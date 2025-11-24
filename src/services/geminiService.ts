
import { GoogleGenAI, Modality } from "@google/genai";
import type { Message, SongAnalysis, FlashcardData } from "../types";

// Helper to get API Key safely in both local and Vite production environments
const getApiKey = () => {
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_KEY) {
    // @ts-ignore
    return import.meta.env.VITE_API_KEY;
  }
  return process.env.API_KEY;
};

const apiKey = getApiKey();

if (!apiKey) {
  console.error("API_KEY is missing. Please set VITE_API_KEY in your environment.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

// --- Helper for Base64 Decoding ---
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// --- Helper for PCM to AudioBuffer ---
function pcmToAudioBuffer(
  data: Uint8Array,
  ctx: AudioContext | OfflineAudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): AudioBuffer {
  // Convert Uint8Array to Int16Array (PCM data)
  const dataInt16 = new Int16Array(data.buffer, data.byteOffset, data.byteLength / 2);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // Normalize 16-bit integer to float range [-1.0, 1.0]
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// --- Flashcard Generation ---

export const generateFlashcardBatch = async (topic: string): Promise<FlashcardData[]> => {
  const prompt = `
    Generate 10 distinct Korean vocabulary/phrases related to the topic: "${topic}".
    Target audience: K-Pop/K-Drama fans learning Korean.
    Format: JSON Array.
    
    Each item must follow this schema:
    {
      "hangul": "string (Korean text)",
      "romaji": "string (Romanized pronunciation)",
      "english": "string (CHINESE translation)",
      "example": "string (Short example sentence in Korean)",
      "category": "${topic}"
    }

    Return ONLY the JSON array.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const json = JSON.parse(response.text || '[]');
    // Ensure it's an array
    return Array.isArray(json) ? json : [];
  } catch (error) {
    console.error("Flashcard Gen Error", error);
    return [];
  }
};

// --- Text Generation ---

export const generateDramaResponse = async (
  history: Message[],
  userMessage: string,
  scenarioContext: string
): Promise<{ text: string; translation: string; correction?: string }> => {
  
  const systemInstruction = `
    You are a Korean Language Tutor acting as a character in a K-Drama.
    Context: ${scenarioContext}
    
    Your goal is to help the user learn Korean through roleplay.
    1. Reply to the user in character (in Korean).
    2. Provide a CHINESE (Simplified) translation of your reply.
    3. If the user made a grammatical error, politely provide a "Correction" field in CHINESE.
    4. Keep the Korean natural but suitable for a learner (adjust complexity based on user input).
    
    Output JSON format:
    {
      "korean_reply": "...",
      "translation": "...",
      "correction": "..." (optional, null if perfect)
    }
  `;

  // Build prompt history slightly for context
  const recentHistory = history.slice(-4).map(h => `${h.role}: ${h.text}`).join('\n');
  const fullPrompt = `Previous context:\n${recentHistory}\n\nUser said: "${userMessage}"\n\nRespond in JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const json = JSON.parse(response.text || '{}');
    return {
      text: json.korean_reply,
      translation: json.translation,
      correction: json.correction
    };
  } catch (error) {
    console.error("Drama API Error", error);
    return { text: "죄송합니다. 다시 말씀해 주세요.", translation: "抱歉，请再说一遍。" };
  }
};

export const analyzeKpopLyrics = async (lyricsOrPhrase: string): Promise<SongAnalysis> => {
  const prompt = `
    Analyze the following Korean lyrics/phrase for a K-Pop fan learning the language: "${lyricsOrPhrase}"
    
    Provide:
    1. Romanization
    2. Chinese (Simplified) Translation
    3. Key Vocabulary (up to 3 words) with Chinese meanings
    4. One key grammar point explained simply in Chinese.
    
    Return strict JSON matching this schema:
    {
      "original": "${lyricsOrPhrase}",
      "romanization": "...",
      "translation": "...",
      "vocabulary": [{ "word": "...", "meaning": "..." }],
      "grammarPoint": "..."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Analysis Error", e);
    throw e;
  }
};

// --- TTS Generation ---

export const generateSpeech = async (text: string): Promise<AudioBuffer | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, 
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) return null;

    // Fix: Use OfflineAudioContext for safe buffer creation without hardware limits
    // We only use this to create the AudioBuffer container, not for rendering.
    const audioContext = new (window.OfflineAudioContext || (window as any).webkitOfflineAudioContext)(1, 1, 24000);
    
    const pcmBytes = decode(base64Audio);
    const audioBuffer = pcmToAudioBuffer(pcmBytes, audioContext);
    return audioBuffer;

  } catch (error) {
    console.error("TTS Error", error);
    return null;
  }
};

export const playAudioBuffer = (buffer: AudioBuffer) => {
  // Use a fresh context for playback. 
  // Browsers handle resampling automatically.
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  source.start(0);
  
  // Clean up context after playback finishes to prevent "Max AudioContexts" error
  source.onended = () => {
    audioContext.close();
  };
};

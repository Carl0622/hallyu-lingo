
import React, { useState, useEffect, useRef } from 'react';
import type { Message, Scenario } from '../types';
import { DRAMA_SCENARIOS } from '../constants';
import { generateDramaResponse, generateSpeech, playAudioBuffer } from '../services/geminiService';
import { completeScenario } from '../services/progressService';

const DramaMode: React.FC = () => {
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startScenario = async (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setIsLoading(true);
    setMessages([]);

    // Initial bot message
    try {
      const response = await generateDramaResponse([], "Start conversation", scenario.initialPrompt);
      const initialMsg: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: response.text,
        translation: response.translation
      };
      setMessages([initialMsg]);
      
      // Auto-play introduction audio
      handlePlayAudio(response.text);

    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !selectedScenario) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText('');
    setIsLoading(true);

    // Track progress: If user has exchanged at least 2 rounds (4 messages including bot), mark as complete
    if (newMessages.length >= 3) {
      completeScenario(selectedScenario.id);
    }

    try {
      const response = await generateDramaResponse(newMessages, inputText, selectedScenario.initialPrompt);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        translation: response.translation,
        correction: response.correction
      };

      setMessages(prev => [...prev, botMsg]);
      
      // Auto-play response
      handlePlayAudio(response.text);

    } catch (error) {
      console.error("Error generating reply", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayAudio = async (text: string) => {
    const buffer = await generateSpeech(text);
    if (buffer) {
      playAudioBuffer(buffer);
    }
  };

  if (!selectedScenario) {
    return (
      <div className="p-4 space-y-6 animate-fade-in-up">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">
          选择你的韩剧场景
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DRAMA_SCENARIOS.map((scenario, index) => (
            <button
              key={scenario.id}
              onClick={() => startScenario(scenario)}
              className="relative overflow-hidden group bg-white/5 border border-white/10 hover:border-pink-500/50 p-6 rounded-2xl text-left transition-all hover:shadow-[0_0_30px_rgba(233,30,99,0.3)] hover:-translate-y-1 animate-fade-in-up opacity-0"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/0 to-purple-500/0 group-hover:from-pink-500/10 group-hover:to-purple-500/10 transition-all duration-500"></div>
              <div className="text-4xl mb-4 transform group-hover:scale-110 transition-transform duration-300">{scenario.icon}</div>
              <h3 className="text-xl font-bold mb-2 text-white relative z-10">{scenario.title}</h3>
              <p className="text-gray-400 text-sm mb-4 relative z-10">{scenario.description}</p>
              <span className={`relative z-10 px-2 py-1 rounded text-xs font-bold 
                ${scenario.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' : 
                  scenario.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                {scenario.difficulty}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)] animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between bg-black/20 p-4 rounded-t-xl backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-3">
          <button onClick={() => setSelectedScenario(null)} className="text-gray-400 hover:text-white transition-colors">
            ← 返回
          </button>
          <span className="text-2xl">{selectedScenario.icon}</span>
          <h3 className="font-bold hidden md:block">{selectedScenario.title}</h3>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-pop-in`}>
            <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl shadow-lg relative transition-all hover:shadow-2xl ${
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-pink-600 to-purple-700 text-white rounded-tr-sm' 
                : 'bg-white/10 border border-white/10 text-gray-100 rounded-tl-sm'
            }`}>
              <div className="text-lg font-medium leading-relaxed">{msg.text}</div>
              
              {msg.translation && (
                <div className="mt-2 text-sm text-gray-400 border-t border-white/10 pt-2 italic">
                  {msg.translation}
                </div>
              )}
              
              {msg.correction && (
                <div className="mt-2 bg-red-500/20 p-2 rounded text-xs text-red-200 border border-red-500/30">
                  <span className="font-bold mr-1">导师提示:</span> 
                  {msg.correction}
                </div>
              )}

              {msg.role === 'model' && (
                <button 
                  onClick={() => handlePlayAudio(msg.text)}
                  className="absolute -right-8 top-2 p-2 bg-white/5 hover:bg-white/20 rounded-full transition-colors text-gray-400 hover:text-white"
                  title="播放语音"
                >
                  🔊
                </button>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start animate-fade-in-up">
            <div className="bg-white/5 p-4 rounded-2xl rounded-tl-sm animate-pulse">
              <div className="h-2 w-12 bg-gray-500 rounded mb-2"></div>
              <div className="h-2 w-24 bg-gray-500 rounded"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-black/20 rounded-b-xl border-t border-white/5">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="输入韩语... (如果卡住了可以用中文)"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-pink-500 transition-colors text-white placeholder-gray-500"
            disabled={isLoading}
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading}
            className="bg-pink-600 hover:bg-pink-500 text-white px-6 py-3 rounded-xl font-bold transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(233,30,99,0.4)] hover:scale-105 active:scale-95"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
};

export default DramaMode;

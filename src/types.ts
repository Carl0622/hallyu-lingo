
export const AppMode = {
  HOME: 'HOME',
  DRAMA: 'DRAMA',
  KPOP: 'KPOP',
  FLASHCARDS: 'FLASHCARDS'
} as const;

export type AppMode = typeof AppMode[keyof typeof AppMode];

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  translation?: string;
  correction?: string; // If the user made a mistake
  romaji?: string;
  audioData?: string; // Base64 audio
  isLoading?: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  icon: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  initialPrompt: string;
}

export interface FlashcardData {
  id?: string;
  hangul: string;
  romaji: string;
  english: string; // Storing Chinese translation here based on existing convention
  example: string;
  category?: string;
}

export interface SongAnalysis {
  original: string;
  romanization: string;
  translation: string;
  vocabulary: { word: string; meaning: string }[];
  grammarPoint: string;
}

export interface UserProgress {
  flashcardsReviewed: number;
  completedScenarios: string[]; // List of Scenario IDs
  learnedCards: string[]; // List of Hangul text (used as ID)
  reviewQueue: string[]; // List of Hangul text to review
  generatedCards: FlashcardData[]; // AI generated cards stored locally
  currentStreak: number; // Current spelling streak
  bestStreak: number; // All-time best streak
}

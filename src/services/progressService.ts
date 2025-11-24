
import type { UserProgress, FlashcardData } from '../types';

const STORAGE_KEY = 'hallyu_lingo_progress';

const defaultProgress: UserProgress = {
  flashcardsReviewed: 0,
  completedScenarios: [],
  learnedCards: [],
  reviewQueue: [],
  generatedCards: [],
  currentStreak: 0,
  bestStreak: 0
};

export const getProgress = (): UserProgress => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultProgress;
    
    const parsed = JSON.parse(stored);
    // Merge with default to handle potential missing fields from older versions
    return { ...defaultProgress, ...parsed };
  } catch (e) {
    return defaultProgress;
  }
};

const saveProgress = (progress: UserProgress) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
};

export const incrementFlashcardCount = (): UserProgress => {
  const current = getProgress();
  const updated = {
    ...current,
    flashcardsReviewed: current.flashcardsReviewed + 1
  };
  saveProgress(updated);
  return updated;
};

export const markCardAsLearned = (cardId: string): UserProgress => {
  const current = getProgress();
  // Remove from review queue if it's there, add to learned
  const updated = {
    ...current,
    flashcardsReviewed: current.flashcardsReviewed + 1,
    reviewQueue: current.reviewQueue.filter(id => id !== cardId),
    learnedCards: Array.from(new Set([...current.learnedCards, cardId]))
  };
  saveProgress(updated);
  return updated;
};

export const markCardForReview = (cardId: string): UserProgress => {
  const current = getProgress();
  // Add to review queue, remove from learned if it was there accidentally
  const updated = {
    ...current,
    flashcardsReviewed: current.flashcardsReviewed + 1,
    learnedCards: current.learnedCards.filter(id => id !== cardId),
    reviewQueue: Array.from(new Set([...current.reviewQueue, cardId]))
  };
  saveProgress(updated);
  return updated;
};

export const saveGeneratedCards = (newCards: FlashcardData[]): UserProgress => {
  const current = getProgress();
  // Avoid duplicates based on hangul
  const existingHangul = new Set(current.generatedCards.map(c => c.hangul));
  const uniqueNewCards = newCards.filter(c => !existingHangul.has(c.hangul));
  
  const updated = {
    ...current,
    generatedCards: [...current.generatedCards, ...uniqueNewCards]
  };
  saveProgress(updated);
  return updated;
};

export const completeScenario = (scenarioId: string): UserProgress => {
  const current = getProgress();
  if (!current.completedScenarios.includes(scenarioId)) {
    const updated = {
      ...current,
      completedScenarios: [...current.completedScenarios, scenarioId]
    };
    saveProgress(updated);
    return updated;
  }
  return current;
};

export const updateSpellingStreak = (isCorrect: boolean): UserProgress => {
  const current = getProgress();
  let newCurrentStreak = current.currentStreak;
  let newBestStreak = current.bestStreak;

  if (isCorrect) {
    newCurrentStreak += 1;
    if (newCurrentStreak > newBestStreak) {
      newBestStreak = newCurrentStreak;
    }
  } else {
    newCurrentStreak = 0;
  }

  const updated = {
    ...current,
    currentStreak: newCurrentStreak,
    bestStreak: newBestStreak
  };
  saveProgress(updated);
  return updated;
};

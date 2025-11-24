
import React, { useState, useEffect } from 'react';
import { AppMode } from './types';
import type { UserProgress } from './types';
import DramaMode from './components/DramaMode';
import KPopAnalyzer from './components/KPopAnalyzer';
import Flashcards from './components/Flashcards';
import { getProgress } from './services/progressService';
import { DRAMA_SCENARIOS } from './constants';

const App: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.HOME);

  // Simple Router Switch
  const renderContent = () => {
    switch (currentMode) {
      case AppMode.DRAMA:
        return <DramaMode />;
      case AppMode.KPOP:
        return <KPopAnalyzer />;
      case AppMode.FLASHCARDS:
        return <Flashcards />;
      case AppMode.HOME:
      default:
        return <Home setCurrentMode={setCurrentMode} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] text-white selection:bg-pink-500 selection:text-white">
      {/* Top Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/30 backdrop-blur-md border-b border-white/5 h-16 flex items-center px-6 justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setCurrentMode(AppMode.HOME)}
        >
          <span className="text-2xl">🫰</span>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-purple-500">
            Hallyu Lingo
          </h1>
        </div>
        <div className="text-sm text-gray-400 hidden md:block">
          AI 辅助韩语学习
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20 pb-24 px-4 md:px-8 max-w-5xl mx-auto min-h-screen">
        {renderContent()}
      </main>

      {/* Bottom Navigation (Mobile Friendly) */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#16213e]/90 backdrop-blur-lg border-t border-white/5 pb-safe">
        <div className="flex justify-around items-center h-20 max-w-lg mx-auto">
          <NavButton 
            active={currentMode === AppMode.HOME} 
            onClick={() => setCurrentMode(AppMode.HOME)}
            icon="🏠" label="首页" 
          />
          <NavButton 
            active={currentMode === AppMode.DRAMA} 
            onClick={() => setCurrentMode(AppMode.DRAMA)}
            icon="🎭" label="韩剧" 
          />
          <NavButton 
            active={currentMode === AppMode.KPOP} 
            onClick={() => setCurrentMode(AppMode.KPOP)}
            icon="🎧" label="K-Pop" 
          />
          <NavButton 
            active={currentMode === AppMode.FLASHCARDS} 
            onClick={() => setCurrentMode(AppMode.FLASHCARDS)}
            icon="🎴" label="基础" 
          />
        </div>
      </div>
    </div>
  );
};

// Sub-components for Home
const Home: React.FC<{ setCurrentMode: (mode: AppMode) => void }> = ({ setCurrentMode }) => {
  const [progress, setProgress] = useState<UserProgress>({ 
    flashcardsReviewed: 0, 
    completedScenarios: [],
    learnedCards: [],
    reviewQueue: [],
    generatedCards: [],
    currentStreak: 0,
    bestStreak: 0
  });

  useEffect(() => {
    setProgress(getProgress());
  }, []);

  return (
    <div className="space-y-12 animate-fade-in text-center py-10">
      <div className="space-y-4">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
          Annyeong! <span className="block text-pink-500">一起来学韩语吧。</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          通过你喜欢的韩剧和音乐沉浸式学习韩语。
        </p>
      </div>

      {/* Progress Section */}
      <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col items-center">
          <span className="text-3xl font-bold text-cyan-400 mb-1">{progress.flashcardsReviewed}</span>
          <span className="text-sm text-gray-400">已学单词</span>
        </div>
        <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col items-center">
          <span className="text-3xl font-bold text-purple-400 mb-1">
            {progress.completedScenarios.length} <span className="text-base text-gray-500">/ {DRAMA_SCENARIOS.length}</span>
          </span>
          <span className="text-sm text-gray-400">已完成场景</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <FeatureCard 
          title="韩剧角色扮演" 
          desc="与 AI 搭档演戏。"
          icon="🎭"
          color="from-purple-500 to-indigo-600"
          onClick={() => setCurrentMode(AppMode.DRAMA)}
        />
        <FeatureCard 
          title="K-Pop 歌词" 
          desc="深度解析你喜欢的歌曲。"
          icon="🎤"
          color="from-pink-500 to-rose-500"
          onClick={() => setCurrentMode(AppMode.KPOP)}
        />
        <FeatureCard 
          title="单词卡" 
          desc="掌握韩语基础。"
          icon="📚"
          color="from-cyan-500 to-blue-500"
          onClick={() => setCurrentMode(AppMode.FLASHCARDS)}
        />
      </div>

      <div className="mt-12 p-6 bg-white/5 rounded-2xl border border-white/10 max-w-2xl mx-auto">
        <h3 className="text-lg font-bold mb-2">💡 每日小贴士</h3>
        <p className="text-gray-300">
          在韩语中，动词词尾会根据礼貌程度变化。韩剧里经常根据关系混合使用敬语（jondaetmal）和非敬语（banmal）！
        </p>
      </div>
    </div>
  );
};

const FeatureCard = ({ title, desc, icon, color, onClick }: any) => (
  <button 
    onClick={onClick}
    className="relative group p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 transition-all hover:-translate-y-2 hover:shadow-2xl text-left overflow-hidden"
  >
    <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity`} />
    <div className="text-4xl mb-4 bg-white/10 w-16 h-16 flex items-center justify-center rounded-2xl">
      {icon}
    </div>
    <h3 className="text-2xl font-bold mb-2">{title}</h3>
    <p className="text-gray-400">{desc}</p>
  </button>
);

const NavButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-pink-500' : 'text-gray-500 hover:text-gray-300'}`}
  >
    <span className={`text-2xl transition-transform ${active ? 'scale-110' : ''}`}>{icon}</span>
    <span className="text-xs font-medium">{label}</span>
  </button>
);

export default App;

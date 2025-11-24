
import React, { useState, useEffect, useCallback } from 'react';
import { BASIC_HANGUL } from '../constants';
import { generateSpeech, playAudioBuffer, generateFlashcardBatch } from '../services/geminiService';
import { getProgress, markCardAsLearned, markCardForReview, saveGeneratedCards, updateSpellingStreak } from '../services/progressService';
import type { FlashcardData } from '../types';

type StudyMode = 'browse' | 'review' | 'collection' | 'spelling';

const Flashcards: React.FC = () => {
  const [mode, setMode] = useState<StudyMode>('browse');
  const [cards, setCards] = useState<FlashcardData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [animState, setAnimState] = useState<'idle' | 'exiting' | 'entering'>('idle');
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showGenModal, setShowGenModal] = useState(false);
  
  // Spelling Mode State
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingStatus, setSpellingStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  
  // Track if we have reached the end of the current session
  const [sessionComplete, setSessionComplete] = useState(false);

  // Load cards only when mode changes or explicitly refreshed
  const loadCards = useCallback(() => {
    const currentProgress = getProgress();
    const allCards = [...BASIC_HANGUL, ...currentProgress.generatedCards];
    const learnedSet = new Set(currentProgress.learnedCards);
    const reviewSet = new Set(currentProgress.reviewQueue);
    
    let filteredCards: FlashcardData[] = [];

    if (mode === 'review') {
      // Review Mode: Only cards in the review queue
      filteredCards = allCards.filter(c => reviewSet.has(c.hangul));
    } else if (mode === 'collection') {
      // Collection Mode: Only learned cards
      filteredCards = allCards.filter(c => learnedSet.has(c.hangul));
    } else if (mode === 'spelling') {
      // Spelling Mode: Learned cards, shuffled
      filteredCards = allCards.filter(c => learnedSet.has(c.hangul));
      // Simple shuffle
      filteredCards = filteredCards.sort(() => Math.random() - 0.5);
    } else {
      // Browse Mode: Only NEW cards (Not learned AND Not in review queue)
      filteredCards = allCards.filter(c => !learnedSet.has(c.hangul) && !reviewSet.has(c.hangul));
    }

    setCards(filteredCards);
    setCurrentIndex(0);
    setSessionComplete(false);
    setIsFlipped(false);
    setAnimState('idle');
    setSpellingInput('');
    setSpellingStatus('idle');
    setShowHint(false);
    
    // Load persistent streak data
    setStreak(currentProgress.currentStreak || 0);
    setBestStreak(currentProgress.bestStreak || 0);
  }, [mode]);

  // Initial load
  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const currentCard = cards[currentIndex];

  const handleSwipe = (dir: 'left' | 'right') => {
    if (animState !== 'idle') return;

    setDirection(dir);
    setAnimState('exiting');

    setTimeout(() => {
      setIsFlipped(false);
      setSpellingInput('');
      setSpellingStatus('idle');
      setShowHint(false);
      
      // Move to next card
      const nextIndex = currentIndex + 1;
      
      if (nextIndex >= cards.length) {
        setSessionComplete(true);
      } else {
        setCurrentIndex(nextIndex);
        setAnimState('entering');
      }
      
      setTimeout(() => {
        setAnimState('idle');
      }, 300);
    }, 300);
  };

  const handleStudyAction = (known: boolean) => {
    if (!currentCard) return;
    
    if (known) {
      markCardAsLearned(currentCard.hangul);
    } else {
      markCardForReview(currentCard.hangul);
    }
    
    handleSwipe('right');
  };

  const handleMoveToReview = (card: FlashcardData) => {
    markCardForReview(card.hangul);
    // Remove from current view immediately
    setCards(prev => prev.filter(c => c.hangul !== card.hangul));
  };

  const playAudio = async (text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const buffer = await generateSpeech(text);
    if (buffer) playAudioBuffer(buffer);
  };

  const handleGenerate = async (topic: string) => {
    setIsGenerating(true);
    const newCards = await generateFlashcardBatch(topic);
    if (newCards.length > 0) {
      saveGeneratedCards(newCards);
      setShowGenModal(false);
      if (mode === 'browse') {
        loadCards();
      } else {
        setMode('browse');
      }
    }
    setIsGenerating(false);
  };

  const checkSpelling = () => {
    if (!currentCard) return;
    const cleanInput = spellingInput.trim().replace(/\s+/g, '');
    const cleanTarget = currentCard.hangul.replace(/\s+/g, '');

    const isCorrect = cleanInput === cleanTarget;
    
    // Update persistent streak
    const updatedProgress = updateSpellingStreak(isCorrect);
    setStreak(updatedProgress.currentStreak);
    setBestStreak(updatedProgress.bestStreak);

    if (isCorrect) {
      setSpellingStatus('correct');
      playAudio(currentCard.hangul);
      // Auto advance after 1.5s
      setTimeout(() => {
        handleSwipe('right');
      }, 1500);
    } else {
      setSpellingStatus('wrong');
      // If wrong, play audio anyway so they hear it
      playAudio(currentCard.hangul);
    }
  };

  const handleSpellingFailAction = (moveToReview: boolean) => {
    if (moveToReview && currentCard) {
      markCardForReview(currentCard.hangul);
    }
    handleSwipe('right');
  };

  const getSlideClass = () => {
    if (animState === 'idle') return 'opacity-100 translate-x-0 scale-100';
    if (animState === 'exiting') {
        return direction === 'right' 
            ? 'opacity-0 -translate-x-20 scale-95' 
            : 'opacity-0 translate-x-20 scale-95';
    }
    if (animState === 'entering') {
        return direction === 'right' 
            ? 'opacity-0 translate-x-20 scale-95'
            : 'opacity-0 -translate-x-20 scale-95';
    }
    return '';
  };

  // Ensure entering animation frame
  React.useEffect(() => {
      if (animState === 'entering') {
          const timer = setTimeout(() => setAnimState('idle'), 50);
          return () => clearTimeout(timer);
      }
  }, [animState]);

  // --- Render Functions ---

  const renderEmptyState = () => {
    if (mode === 'review') {
      return (
        <div className="text-center py-20 text-gray-400 bg-white/5 rounded-2xl p-10 border border-white/10 w-full max-w-md mx-4 animate-pop-in">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-2xl font-bold text-white mb-2">复习完成！</h3>
          <p className="mb-6">你已经复习了所有标记为生疏的单词。</p>
          <button onClick={() => setMode('browse')} className="bg-pink-600 hover:bg-pink-500 text-white px-6 py-2 rounded-xl font-bold transition-all">
            去学习新单词
          </button>
        </div>
      );
    } else if (mode === 'collection') {
       return (
        <div className="text-center py-20 text-gray-400 bg-white/5 rounded-2xl p-10 border border-white/10 w-full max-w-md mx-4 animate-pop-in">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-2xl font-bold text-white mb-2">词库为空</h3>
          <p className="mb-6">你还没有掌握任何单词，快去学习吧！</p>
          <button onClick={() => setMode('browse')} className="bg-pink-600 hover:bg-pink-500 text-white px-6 py-2 rounded-xl font-bold transition-all">
            开始学习
          </button>
        </div>
      );
    } else if (mode === 'spelling') {
      return (
        <div className="text-center py-20 text-gray-400 bg-white/5 rounded-2xl p-10 border border-white/10 w-full max-w-md mx-4 animate-pop-in">
          <div className="text-6xl mb-4">✍️</div>
          <h3 className="text-2xl font-bold text-white mb-2">无法开始测试</h3>
          <p className="mb-6">你需要先在“新词学习”中掌握一些单词，才能进行拼写测试。</p>
          <button onClick={() => setMode('browse')} className="bg-pink-600 hover:bg-pink-500 text-white px-6 py-2 rounded-xl font-bold transition-all">
            去背单词
          </button>
        </div>
      );
    } else {
      return (
        <div className="text-center py-20 text-gray-400 bg-white/5 rounded-2xl p-10 border border-white/10 w-full max-w-md mx-4 animate-pop-in">
          <div className="text-6xl mb-4">🌟</div>
          <h3 className="text-2xl font-bold text-white mb-2">全部已学完！</h3>
          <p className="mb-6">现有库中的单词你都已经掌握了。</p>
          <button 
            onClick={() => setShowGenModal(true)}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(8,145,178,0.4)]"
          >
            + 生成新单词
          </button>
        </div>
      );
    }
  };

  const renderCollection = () => (
    <div className="w-full max-w-4xl px-4 animate-fade-in-up">
      <div className="mb-6 text-gray-400 text-sm flex justify-between items-center">
        <span>共掌握 {cards.length} 个单词</span>
        <span>点击卡片播放发音</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
        {cards.map((card, idx) => (
          <div 
            key={idx} 
            onClick={() => playAudio(card.hangul)}
            className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-pink-500/50 rounded-xl p-4 transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex flex-col h-full justify-between">
              <div>
                <h4 className="text-xl font-bold text-white mb-1">{card.hangul}</h4>
                <p className="text-pink-400 text-xs mb-2 font-mono">{card.romaji}</p>
                <p className="text-gray-300 text-sm line-clamp-2">{card.english}</p>
              </div>
              <div className="mt-4 flex justify-between items-end border-t border-white/5 pt-3">
                 <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-gray-400 uppercase">{card.category || 'Word'}</span>
                 <button 
                   onClick={(e) => {
                     e.stopPropagation();
                     handleMoveToReview(card);
                   }}
                   className="text-xs text-gray-500 hover:text-red-400 underline decoration-dotted transition-colors z-10"
                   title="移回复习队列"
                 >
                   忘了?
                 </button>
              </div>
            </div>
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-pink-500">
              🔊
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSpellingMode = () => {
    if (!currentCard) return null;

    return (
      <div className={`w-full max-w-md mx-4 transition-all duration-300 ease-out ${getSlideClass()}`}>
        
        {/* Progress */}
        <div className="w-full flex items-center gap-3 mb-8">
           <span className="text-xs font-bold text-gray-500">{currentIndex + 1}</span>
           <div className="flex-1 bg-white/10 h-1 rounded-full overflow-hidden">
             <div 
               className="h-full bg-cyan-500 transition-all duration-300" 
               style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
             />
           </div>
           <span className="text-xs font-bold text-gray-500">{cards.length}</span>
        </div>

        {/* Card */}
        <div className="bg-[#1a1a2e] border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
           {/* Background Decoration */}
           <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl"></div>
           <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl"></div>

           {/* Streak Counter with Best Score */}
           <div className="absolute top-4 left-4 flex gap-2">
             <div className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full border border-orange-500/30" title="当前连对">
                <span className="text-xl animate-pulse-slow">🔥</span>
                <span key={streak} className={`text-orange-400 font-bold font-mono text-lg ${streak > 0 ? 'animate-pop-in' : ''}`}>
                  {streak}
                </span>
             </div>
             {bestStreak > 0 && (
               <div className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full border border-yellow-500/30" title="历史最高">
                  <span className="text-lg">🏆</span>
                  <span className="text-yellow-400 font-bold font-mono text-lg">{bestStreak}</span>
               </div>
             )}
           </div>

           <div className="text-center relative z-10 mt-12">
             <span className="text-xs font-bold px-2 py-1 bg-white/5 rounded uppercase tracking-wider text-gray-400 mb-4 inline-block">
               {currentCard.category || 'TEST'}
             </span>
             
             <h3 className="text-4xl font-bold text-white mb-6 animate-pulse-slow">
               {currentCard.english}
             </h3>

             {/* Hint Section */}
             {showHint && (
               <div className="mb-6 text-pink-400 font-mono text-sm animate-fade-in-up bg-white/5 py-1 px-3 rounded inline-block">
                 {currentCard.romaji}
               </div>
             )}

             {/* Input Area */}
             <div className="relative mb-6">
                <input
                  type="text"
                  value={spellingInput}
                  onChange={(e) => setSpellingInput(e.target.value)}
                  disabled={spellingStatus !== 'idle'}
                  placeholder="在此输入韩语..."
                  className={`w-full bg-black/20 text-center text-2xl font-bold py-4 border-b-2 focus:outline-none transition-colors rounded-t-lg
                    ${spellingStatus === 'correct' ? 'border-green-500 text-green-400' : 
                      spellingStatus === 'wrong' ? 'border-red-500 text-red-400' : 'border-white/20 text-white focus:border-cyan-500'}`}
                  onKeyDown={(e) => e.key === 'Enter' && spellingStatus === 'idle' && checkSpelling()}
                />
                
                {spellingStatus === 'correct' && (
                  <div className="absolute right-2 top-4 text-green-500 text-2xl animate-pop-in">✅</div>
                )}
                {spellingStatus === 'wrong' && (
                  <div className="absolute right-2 top-4 text-red-500 text-2xl animate-pop-in">❌</div>
                )}
             </div>

             {/* Answer Reveal (Only when wrong) */}
             {spellingStatus === 'wrong' && (
               <div className="mb-6 animate-fade-in-up p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                 <p className="text-gray-400 text-xs mb-1">正确答案</p>
                 <p className="text-2xl font-bold text-white">{currentCard.hangul}</p>
                 <p className="text-sm text-gray-500 mt-1">{currentCard.romaji}</p>
               </div>
             )}

             {/* Controls */}
             {spellingStatus === 'idle' ? (
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowHint(!showHint)}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 text-sm font-bold transition-colors"
                  >
                    {showHint ? '隐藏提示' : '提示'}
                  </button>
                  <button 
                    onClick={checkSpelling}
                    disabled={!spellingInput}
                    className="flex-[2] py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-white text-lg font-bold transition-colors shadow-lg shadow-cyan-900/20"
                  >
                    检查
                  </button>
                </div>
             ) : spellingStatus === 'wrong' ? (
                <div className="flex gap-3 animate-fade-in-up">
                  <button 
                    onClick={() => handleSpellingFailAction(true)}
                    className="flex-1 py-3 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded-xl font-bold transition-colors"
                  >
                    加入复习
                  </button>
                  <button 
                    onClick={() => handleSpellingFailAction(false)}
                    className="flex-[2] py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-colors"
                  >
                    我记住了，下一题
                  </button>
                </div>
             ) : (
                <div className="h-12 flex items-center justify-center text-green-400 font-bold animate-pulse">
                  回答正确！
                </div>
             )}

           </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-100px)] animate-fade-in-up pb-20">
        
        {/* Top Controls */}
        <div className="w-full max-w-3xl flex justify-between items-center mb-6 px-4">
          <div className="flex bg-white/10 rounded-lg p-1 overflow-x-auto no-scrollbar max-w-[calc(100%-100px)]">
             <button 
               onClick={() => setMode('browse')}
               className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${mode === 'browse' ? 'bg-pink-600 text-white' : 'text-gray-400 hover:text-white'}`}
             >
               新词
             </button>
             <button 
               onClick={() => setMode('review')}
               className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${mode === 'review' ? 'bg-pink-600 text-white' : 'text-gray-400 hover:text-white'}`}
             >
               复习
             </button>
             <button 
               onClick={() => setMode('collection')}
               className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${mode === 'collection' ? 'bg-pink-600 text-white' : 'text-gray-400 hover:text-white'}`}
             >
               词库
             </button>
             <button 
               onClick={() => setMode('spelling')}
               className={`px-4 py-2 rounded-md text-sm font-bold transition-all whitespace-nowrap ${mode === 'spelling' ? 'bg-cyan-600 text-white shadow-lg' : 'text-cyan-400 hover:text-cyan-200'}`}
             >
               拼写测试
             </button>
          </div>
          {mode !== 'collection' && mode !== 'spelling' && (
            <button 
              onClick={() => setShowGenModal(true)}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 font-bold bg-cyan-900/30 px-3 md:px-4 py-2 rounded-lg border border-cyan-500/30 hover:border-cyan-500/60 transition-all text-sm whitespace-nowrap ml-2"
            >
              <span>+ 生成</span>
            </button>
          )}
        </div>

        {/* Content Area */}
        {mode === 'collection' ? (
          cards.length === 0 ? renderEmptyState() : renderCollection()
        ) : mode === 'spelling' ? (
          cards.length === 0 ? renderEmptyState() : (sessionComplete ? (
            <div className="text-center py-20 text-gray-400 bg-white/5 rounded-2xl p-10 border border-white/10 w-full max-w-md mx-4 animate-pop-in">
              <div className="text-6xl mb-4">💯</div>
              <h3 className="text-2xl font-bold text-white mb-2">测试完成！</h3>
              <p className="mb-6">你的拼写能力越来越强了。</p>
              <div className="flex gap-4 justify-center">
                <button onClick={() => loadCards()} className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2 rounded-xl transition-all font-bold">
                  再来一组
                </button>
              </div>
            </div>
          ) : renderSpellingMode())
        ) : (
          /* Study & Review Mode */
          <>
            {cards.length === 0 ? (
              renderEmptyState()
            ) : sessionComplete ? (
              <div className="text-center py-20 text-gray-400 bg-white/5 rounded-2xl p-10 border border-white/10 w-full max-w-md mx-4 animate-pop-in">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-2xl font-bold text-white mb-2">本组学习完成</h3>
                <p className="mb-6">做的不错！要继续学习下一组吗？</p>
                <div className="flex gap-4 justify-center">
                  <button onClick={() => loadCards()} className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl transition-all">
                    刷新列表
                  </button>
                </div>
              </div>
            ) : (
              <>
                 {/* Progress Bar (Current Session) */}
                 <div className="w-full max-w-sm flex items-center gap-3 mb-8 px-4">
                    <span className="text-xs font-bold text-gray-500">{currentIndex + 1}</span>
                    <div className="flex-1 bg-white/10 h-1 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-pink-500 transition-all duration-300" 
                        style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-gray-500">{cards.length}</span>
                 </div>

                 {/* Card Area */}
                 <div className={`relative w-80 h-[450px] cursor-pointer perspective-1000 group transition-all duration-300 ease-out ${getSlideClass()}`}
                      onClick={() => setIsFlipped(!isFlipped)}>
                      
                   <div className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
                     {/* Front */}
                     <div className="absolute w-full h-full bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl shadow-[0_0_20px_rgba(79,70,229,0.2)] backface-hidden flex flex-col items-center justify-center border border-white/10 hover:shadow-[0_0_40px_rgba(236,72,153,0.4)] transition-shadow">
                       <div className="absolute top-4 right-4 text-xs font-bold px-2 py-1 bg-white/10 rounded uppercase tracking-wider text-gray-300">
                         {currentCard.category || 'Basic'}
                       </div>
                       <span className="text-6xl mb-6 font-bold text-white tracking-tight">{currentCard.hangul}</span>
                       <span className="text-purple-300 text-sm font-medium opacity-60">点击翻转</span>
                       
                       <button 
                         onClick={(e) => playAudio(currentCard.hangul, e)}
                         className="absolute bottom-8 p-4 bg-white/10 rounded-full hover:bg-pink-600 hover:text-white transition-all z-10 hover:scale-110 active:scale-95 text-pink-400 backdrop-blur-sm"
                         title="发音"
                       >
                         🔊
                       </button>
                     </div>

                     {/* Back */}
                     <div className="absolute w-full h-full bg-[#eee] rounded-3xl shadow-xl backface-hidden rotate-y-180 flex flex-col items-center justify-center p-6 text-center border-4 border-white">
                        <div className="flex-1 flex flex-col justify-center items-center w-full">
                          <h3 className="text-4xl font-bold text-gray-900 mb-2">{currentCard.english}</h3>
                          <p className="text-pink-600 font-mono text-lg mb-6">{currentCard.romaji}</p>
                          
                          <div className="bg-white p-4 rounded-xl w-full shadow-sm border border-gray-200">
                            <p className="text-xs text-gray-400 uppercase font-bold mb-2 tracking-widest">Example</p>
                            <p className="text-gray-800 font-medium leading-relaxed">"{currentCard.example}"</p>
                            <button 
                             onClick={(e) => { e.stopPropagation(); playAudio(currentCard.example, e); }}
                             className="mt-2 text-xs text-gray-400 hover:text-pink-500 flex items-center justify-center gap-1 w-full"
                            >
                              🔊 播放例句
                            </button>
                          </div>
                        </div>
                     </div>
                   </div>
                 </div>

                 {/* Study Controls */}
                 <div className="flex gap-6 mt-10">
                   <button 
                     onClick={() => handleStudyAction(false)}
                     className="flex flex-col items-center gap-1 group"
                     title="加入复习列表"
                   >
                     <div className="w-16 h-16 rounded-full bg-white/5 border border-red-500/30 flex items-center justify-center text-2xl group-hover:bg-red-500/20 group-hover:border-red-500 group-hover:scale-110 transition-all text-red-400">
                        🤔
                     </div>
                     <span className="text-xs text-gray-400 group-hover:text-red-400">生疏</span>
                   </button>

                   <button 
                      onClick={(e) => playAudio(currentCard.hangul, e)}
                      className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/20 transition-all text-xl"
                   >
                     🔊
                   </button>

                   <button 
                     onClick={() => handleStudyAction(true)}
                     className="flex flex-col items-center gap-1 group"
                     title="标记为已掌握"
                   >
                     <div className="w-16 h-16 rounded-full bg-white/5 border border-green-500/30 flex items-center justify-center text-2xl group-hover:bg-green-500/20 group-hover:border-green-500 group-hover:scale-110 transition-all text-green-400">
                        😎
                     </div>
                     <span className="text-xs text-gray-400 group-hover:text-green-400">掌握</span>
                   </button>
                 </div>
              </>
            )}
          </>
        )}

        {/* Generator Modal */}
        {showGenModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in-up">
            <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <h3 className="text-xl font-bold mb-4">生成新单词卡</h3>
              <p className="text-gray-400 text-sm mb-6">输入任何主题（例如：K-Pop 术语, 办公室韩语, 恋爱）, AI 将为您生成 10 张专属卡片。</p>
              
              <div className="grid grid-cols-2 gap-2 mb-4">
                 {['K-Pop Slang', 'Romance', 'Office', 'Travel', 'Food', 'School'].map(topic => (
                   <button 
                     key={topic}
                     onClick={() => handleGenerate(topic)}
                     disabled={isGenerating}
                     className="p-2 bg-white/5 hover:bg-pink-600/20 border border-white/10 rounded hover:border-pink-500/50 text-sm transition-all"
                   >
                     {topic}
                   </button>
                 ))}
              </div>

              <div className="relative">
                <input 
                  type="text" 
                  placeholder="或输入自定义主题..."
                  className="w-full bg-black/30 border border-white/20 rounded-xl px-4 py-3 focus:border-pink-500 outline-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleGenerate(e.currentTarget.value);
                  }}
                />
                {isGenerating && (
                  <div className="absolute right-3 top-3 text-pink-500 animate-pulse text-sm font-bold">
                    生成中...
                  </div>
                )}
              </div>
              
              <button 
                onClick={() => setShowGenModal(false)}
                className="mt-6 w-full py-3 text-gray-400 hover:text-white"
              >
                关闭
              </button>
            </div>
          </div>
        )}

        <style>{`
          .perspective-1000 { perspective: 1000px; }
          .transform-style-3d { transform-style: preserve-3d; }
          .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
          .rotate-y-180 { transform: rotateY(180deg); }
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}</style>
    </div>
  );
};

export default Flashcards;

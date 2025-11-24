
import React, { useState } from 'react';
import { analyzeKpopLyrics, generateSpeech, playAudioBuffer } from '../services/geminiService';
import type { SongAnalysis } from '../types';

const KPopAnalyzer: React.FC = () => {
  const [input, setInput] = useState('');
  const [analysis, setAnalysis] = useState<SongAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const result = await analyzeKpopLyrics(input);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const playPronunciation = async (text: string) => {
    const buffer = await generateSpeech(text);
    if (buffer) playAudioBuffer(buffer);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">
          K-Pop 歌词解析
        </h2>
        <p className="text-gray-400">粘贴一句你喜欢的歌词来学习。</p>
      </div>

      <div className="bg-white/5 p-6 rounded-2xl border border-white/10 shadow-xl">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="例如：멈추지 않아 (Start-Up OST)"
          className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500 h-32 resize-none"
        />
        <div className="flex justify-end mt-4">
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-2 rounded-full font-bold transition-all shadow-[0_0_20px_rgba(8,145,178,0.4)] disabled:opacity-50"
          >
            {loading ? '解析中...' : '解析'}
          </button>
        </div>
      </div>

      {analysis && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-2xl border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">🎵</div>
            
            {/* Header */}
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">{analysis.original}</h3>
                <p className="text-cyan-400 font-mono text-sm">{analysis.romanization}</p>
              </div>
              <button 
                onClick={() => playPronunciation(analysis.original)}
                className="bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors"
              >
                🔊
              </button>
            </div>

            {/* Translation */}
            <div className="mb-6 bg-black/30 p-4 rounded-xl border-l-4 border-purple-500">
              <p className="text-gray-300 italic">"{analysis.translation}"</p>
            </div>

            {/* Vocab & Grammar Grid */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-xl">
                <h4 className="text-sm uppercase tracking-wider text-gray-500 mb-3 font-bold">词汇</h4>
                <ul className="space-y-2">
                  {analysis.vocabulary.map((vocab, idx) => (
                    <li key={idx} className="flex justify-between items-center text-sm border-b border-white/5 pb-1 last:border-0">
                      <span className="text-pink-300 font-medium">{vocab.word}</span>
                      <span className="text-gray-400">{vocab.meaning}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white/5 p-4 rounded-xl">
                <h4 className="text-sm uppercase tracking-wider text-gray-500 mb-3 font-bold">语法点</h4>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {analysis.grammarPoint}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KPopAnalyzer;

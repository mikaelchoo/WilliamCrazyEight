import React from 'react';
import { motion } from 'motion/react';
import { Play, ShieldAlert, Sparkles, Volume2, VolumeX, HelpCircle, Trophy } from 'lucide-react';
import { GameStats } from '../types';
import { playSound } from '../lib/sound';

interface GameMenuProps {
  stats: GameStats;
  difficulty: 'normal' | 'smart';
  setDifficulty: (difficulty: 'normal' | 'smart') => void;
  soundOn: boolean;
  setSoundOn: (on: boolean) => void;
  onStartGame: () => void;
  onOpenRules: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({
  stats,
  difficulty,
  setDifficulty,
  soundOn,
  setSoundOn,
  onStartGame,
  onOpenRules,
}) => {
  const handleDifficultyChange = (level: 'normal' | 'smart') => {
    playSound('click');
    setDifficulty(level);
  };

  const handleToggleSound = () => {
    const nextVal = !soundOn;
    setSoundOn(nextVal);
    // play a test sound if turning on
    if (nextVal) {
      setTimeout(() => playSound('click'), 50);
    }
  };

  const winRate = stats.gamesPlayed > 0 ? Math.round((stats.playerWins / stats.gamesPlayed) * 100) : 0;

  return (
    <div className="w-full max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden text-slate-300">
      {/* Decorative Golden Corner Ribbons */}
      <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none overflow-hidden">
        <div className="absolute top-4 -right-10 w-28 py-1 bg-amber-500 text-slate-950 font-bold font-mono text-[9px] uppercase text-center rotate-45 tracking-widest shadow-sm">
          William Pro
        </div>
      </div>

      {/* Header Visual */}
      <div className="text-center mb-8 relative">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 mb-4 shadow-inner"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center shadow-lg">
            <span className="text-slate-950 font-extrabold text-2xl">8</span>
          </div>
        </motion.div>

        <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-none mb-2 font-sans">
          William 疯狂 8 点
        </h1>
        <p className="text-sm text-slate-400 max-w-sm mx-auto font-mono">
          William Crazy Eights Edition
        </p>
      </div>

      {/* Stats Panel */}
      <div className="bg-slate-950/50 border border-slate-800/60 rounded-2xl p-4 mb-6">
        <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase flex items-center mb-3 font-mono">
          <Trophy className="w-3.5 h-3.5 text-amber-500 mr-1.5" /> 历史战绩 (LIFETIME STATS)
        </h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
            <div className="text-xs text-slate-500 font-mono">胜场 (WINS)</div>
            <div className="text-xl font-bold text-sky-400 mt-0.5">{stats.playerWins}</div>
          </div>
          <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
            <div className="text-xs text-slate-500 font-mono">败场 (LOSSES)</div>
            <div className="text-xl font-bold text-rose-400 mt-0.5">{stats.aiWins}</div>
          </div>
          <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
            <div className="text-xs text-slate-500 font-mono">胜率 (RATE)</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5">{winRate}%</div>
          </div>
        </div>
      </div>

      {/* Game Settings */}
      <div className="space-y-4 mb-8">
        {/* Difficulty Select */}
        <div className="flex flex-col space-y-2">
          <span className="text-xs font-semibold text-slate-400 font-mono flex items-center">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500 mr-1.5" /> AI 对手难度等级
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleDifficultyChange('normal')}
              className={`py-3 px-4 rounded-xl border font-medium text-xs md:text-sm transition-all focus:outline-none ${
                difficulty === 'normal'
                  ? 'border-sky-500 bg-sky-500/10 text-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.15)]'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
              }`}
              id="difficulty-normal-btn"
            >
              普通智能 AI (Normal)
            </button>
            <button
              onClick={() => handleDifficultyChange('smart')}
              className={`py-3 px-4 rounded-xl border font-medium text-xs md:text-sm transition-all focus:outline-none flex items-center justify-center space-x-1 ${
                difficulty === 'smart'
                  ? 'border-amber-500 bg-amber-500/10 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
              }`}
              id="difficulty-smart-btn"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-400 mr-1" />
              <span>大师级狂暴 AI (Smart)</span>
            </button>
          </div>
        </div>

        {/* Audio Toggle */}
        <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-slate-950/30 border border-slate-800/40">
          <div className="flex items-center space-x-3">
            {soundOn ? (
              <Volume2 className="w-5 h-5 text-sky-400" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-500" />
            )}
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-200">游戏音效</span>
              <span className="text-[10px] text-slate-500">点击、发牌与出牌声音反馈</span>
            </div>
          </div>
          <button
            onClick={handleToggleSound}
            className={`w-12 h-6 rounded-full p-1 transition-colors focus:outline-none ${
              soundOn ? 'bg-sky-500' : 'bg-slate-700'
            }`}
            id="sound-toggle-slider"
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                soundOn ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Menu Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onOpenRules}
          className="flex-1 py-3.5 px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700/60 hover:border-slate-600 font-semibold text-sm transition-all flex items-center justify-center space-x-2 focus:outline-none"
          id="menu-rules-btn"
        >
          <HelpCircle className="w-4 h-4 text-slate-400" />
          <span>游戏规则规则</span>
        </button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStartGame}
          className="flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 font-bold text-slate-950 text-sm tracking-wide shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 transition-all flex items-center justify-center space-x-2 focus:outline-none"
          id="menu-start-btn"
        >
          <Play className="w-4 h-4 fill-slate-950 text-slate-950" />
          <span>开 始 对 局</span>
        </motion.button>
      </div>

      {/* Decorative Footer */}
      <div className="mt-8 text-center text-[10px] text-slate-600 font-mono">
        DESIGNED BY WILLIAM • ALL RIGHTS RESERVED • V1.0.0
      </div>
    </div>
  );
};

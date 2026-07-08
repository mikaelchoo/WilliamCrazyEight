import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Suit } from '../types';
import { getSuitSymbol, getSuitName, getSuitColorClass } from '../utils/cardUtils';
import { playSound } from '../lib/sound';

interface SuitSelectionModalProps {
  isOpen: boolean;
  onSelect: (suit: Suit) => void;
}

export const SuitSelectionModal: React.FC<SuitSelectionModalProps> = ({ isOpen, onSelect }) => {
  const suits: Suit[] = ['H', 'D', 'C', 'S'];

  const handleSelect = (suit: Suit) => {
    playSound('click');
    onSelect(suit);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl text-center"
            id="suit-selection-modal-box"
          >
            {/* Header Sparkles Banner */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500" />

            <h3 className="text-xl font-bold text-white mb-2 tracking-wide font-sans mt-2">
              ♣ 疯狂8点：选择新花色 ♦
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              您刚刚打出了一张万能 8 点！请为下一位玩家指定接下来的花色：
            </p>

            <div className="grid grid-cols-2 gap-4">
              {suits.map((suit) => {
                const symbol = getSuitSymbol(suit);
                
                // Optimized colors for dark background modal:
                // Red/Rose for Hearts, Amber/Orange for Diamonds,
                // Light Slate/White for Clubs and Spades to represent "black" suits clearly
                let colorClass = 'text-slate-200';
                if (suit === 'H') colorClass = 'text-rose-500';
                else if (suit === 'D') colorClass = 'text-amber-500';
                else if (suit === 'C') colorClass = 'text-emerald-400'; // Using beautiful emerald for clubs
                else if (suit === 'S') colorClass = 'text-sky-400';     // Using beautiful sky-blue for spades
                
                const name = getSuitName(suit).split(' ')[0]; // Extract chinese name (e.g. 红心)

                return (
                  <motion.button
                    key={suit}
                    whileHover={{ scale: 1.05, y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSelect(suit)}
                    className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-800 border-2 border-slate-700 hover:border-amber-500 transition-colors duration-200 group relative overflow-hidden focus:outline-none"
                    id={`btn-suit-${suit}`}
                  >
                    {/* Background Glow */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-800 to-slate-700 opacity-20 group-hover:opacity-40 transition-opacity" />

                    <span className={`text-5xl mb-2 font-serif select-none ${colorClass}`}>
                      {symbol}
                    </span>
                    <span className="text-xs font-semibold text-slate-300 group-hover:text-amber-400">
                      {name}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-6 text-[11px] text-slate-500 font-mono">
              WILLIAM CRAZY EIGHTS • 游戏策略
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

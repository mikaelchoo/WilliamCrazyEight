import React from 'react';
import { motion } from 'motion/react';
import { Card, Suit } from '../types';
import { getSuitSymbol, getSuitColorClass } from '../utils/cardUtils';
import { Crown, Sparkles } from 'lucide-react';

interface CardComponentProps {
  card: Card;
  isFaceUp: boolean;
  isPlayable?: boolean;
  onClick?: () => void;
  isDragging?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const CardComponent: React.FC<CardComponentProps> = ({
  card,
  isFaceUp,
  isPlayable = false,
  onClick,
  size = 'md',
}) => {
  const { suit, value, isWild } = card;
  const suitSymbol = getSuitSymbol(suit);
  const colorClass = getSuitColorClass(suit);

  // Responsive dimension sizes
  const sizeClasses = {
    sm: 'w-16 h-24 text-xs rounded-md shadow-sm',
    md: 'w-24 h-36 text-sm rounded-lg shadow-md',
    lg: 'w-32 h-48 text-base rounded-xl shadow-lg',
  };

  const isFaceCard = ['J', 'Q', 'K'].includes(value);

  // Card Back design
  if (!isFaceUp) {
    return (
      <motion.div
        layoutId={card.id}
        className={`${sizeClasses[size]} relative select-none cursor-pointer overflow-hidden border-2 border-white bg-slate-900`}
        whileHover={{
          y: onClick ? -8 : 0,
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.15)',
        }}
        onClick={onClick}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        id={`card-back-${card.id}`}
      >
        {/* Intricate Card Back Pattern */}
        <div className="absolute inset-1.5 border border-amber-500/30 rounded bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 flex flex-col items-center justify-between p-2">
          <div className="text-[10px] text-amber-500/20 font-mono tracking-widest">W8</div>
          <div className="w-8 h-8 rounded-full border border-amber-500/40 flex items-center justify-center bg-slate-900/60 shadow-inner">
            <div className="w-5 h-5 rounded-full border border-amber-500/20 bg-gradient-to-tr from-amber-500/30 to-yellow-400/10 flex items-center justify-center">
              <span className="text-amber-500 font-bold text-xs select-none">8</span>
            </div>
          </div>
          <div className="text-[10px] text-amber-500/20 font-mono tracking-widest">W8</div>
        </div>
      </motion.div>
    );
  }

  // Card Front design
  return (
    <motion.div
      layoutId={card.id}
      onClick={isPlayable || onClick ? onClick : undefined}
      className={`
        ${sizeClasses[size]}
        relative select-none flex flex-col justify-between p-2.5 bg-white border border-slate-200 text-slate-800
        ${onClick && (isPlayable ? 'cursor-pointer' : 'cursor-not-allowed opacity-40')}
        transition-opacity duration-200
      `}
      style={{
        boxShadow: isPlayable
          ? '0 0 14px 2px rgba(234, 179, 8, 0.65), 0 4px 6px -1px rgba(0, 0, 0, 0.1)'
          : '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      }}
      whileHover={
        isPlayable && onClick
          ? {
              y: -14,
              scale: 1.05,
              borderColor: '#f59e0b',
              boxShadow: '0 0 18px 4px rgba(245, 158, 11, 0.8), 0 10px 15px -3px rgba(0, 0, 0, 0.2)',
            }
          : undefined
      }
      whileTap={isPlayable && onClick ? { scale: 0.95 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      id={`card-front-${card.id}`}
    >
      {/* Top Left corner value & suit */}
      <div className="flex flex-col items-center leading-none">
        <span className={`font-bold font-sans ${isWild ? 'text-amber-500 text-lg' : colorClass}`}>
          {value}
        </span>
        <span className={`text-xs ${colorClass}`}>{suitSymbol}</span>
      </div>

      {/* Center artwork */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {isWild ? (
          <div className="flex flex-col items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
              className="relative p-1 rounded-full bg-amber-500/10 border border-amber-500/20"
            >
              <Sparkles className="w-7 h-7 text-amber-500 animate-pulse" />
            </motion.div>
            <span className="text-[10px] font-bold text-amber-600 mt-1 font-mono tracking-tighter">
              CRAZY 8
            </span>
          </div>
        ) : isFaceCard ? (
          <div className="flex flex-col items-center opacity-85">
            <Crown className={`w-8 h-8 ${colorClass}`} />
            <span className={`text-[10px] font-bold font-mono mt-0.5 ${colorClass}`}>
              {value}
            </span>
          </div>
        ) : (
          <span className={`text-4xl select-none opacity-90 ${colorClass}`}>{suitSymbol}</span>
        )}
      </div>

      {/* Bottom Right corner value & suit (rotated) */}
      <div className="flex flex-col items-center leading-none self-end rotate-180">
        <span className={`font-bold font-sans ${isWild ? 'text-amber-500 text-lg' : colorClass}`}>
          {value}
        </span>
        <span className={`text-xs ${colorClass}`}>{suitSymbol}</span>
      </div>

      {/* Playable Indicator */}
      {isPlayable && (
        <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
        </span>
      )}
    </motion.div>
  );
};

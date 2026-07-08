import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, HelpCircle, Award, RefreshCw, Zap } from 'lucide-react';
import { playSound } from '../lib/sound';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  const handleClose = () => {
    playSound('click');
    onClose();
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
            onClick={handleClose}
            className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl text-slate-300 scrollbar-thin scrollbar-thumb-slate-700"
            id="rules-modal-box"
          >
            {/* Header with Close */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-amber-500" />
                <h3 className="text-lg font-bold text-white tracking-wide">
                  William疯狂8点 游戏指南
                </h3>
              </div>
              <button
                onClick={handleClose}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                id="btn-close-rules"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Rules Content */}
            <div className="space-y-4 text-sm leading-relaxed">
              <section>
                <h4 className="text-white font-semibold flex items-center mb-1 text-sm">
                  <Zap className="w-4 h-4 mr-1.5 text-amber-500" /> 1. 初始状态
                </h4>
                <p className="text-slate-400 pl-5">
                  游戏使用一副标准 **52张扑克牌**（不包含大/小王）。每局开始时，玩家和AI对手将各自获得 **8张手牌**。剩余的卡牌堆积为“摸牌堆”（Draw Pile），而翻开的第一张牌则作为“弃牌堆”（Discard Pile）的起点。
                </p>
              </section>

              <section>
                <h4 className="text-white font-semibold flex items-center mb-1 text-sm">
                  <RefreshCw className="w-4 h-4 mr-1.5 text-blue-400" /> 2. 轮流出牌规则
                </h4>
                <p className="text-slate-400 pl-5">
                  玩家与AI轮流进行回合。你打出的牌必须在 **“花色 (Suit)”** 或 **“点数 (Value)”** 上，与弃牌堆最顶部的牌保持一致。
                </p>
              </section>

              <section>
                <h4 className="text-white font-semibold flex items-center mb-1 text-sm">
                  <Award className="w-4 h-4 mr-1.5 text-yellow-400" /> 3. 黄金万能 8 点 (Crazy 8s)
                </h4>
                <p className="text-slate-400 pl-5">
                  数字 **“8”** 是游戏里的黄金万能牌。**无论当前桌面是什么花色和点数，你都可以在任何时候打出 8**。在打出 8 后，你可以任意指定一个新的活跃花色（红心、方块、梅花或黑桃），迫使对方玩家在下回合必须出该花色的牌。
                </p>
              </section>

              <section>
                <h4 className="text-white font-semibold flex items-center mb-1 text-sm">
                  <X className="w-4 h-4 mr-1.5 text-rose-400" /> 4. 摸牌 & 跳过回合
                </h4>
                <ul className="list-disc list-inside text-slate-400 pl-5 space-y-1">
                  <li>当你的回合没有匹配的牌可出时，必须点击 **摸牌堆** 摸一张牌。</li>
                  <li>每次最多可连续摸 3 张牌，直到摸到可打出的牌。</li>
                  <li>如果摸到了可出牌，可以立即打出。</li>
                  <li>若连续摸满 3 张依然无牌可出，或者摸牌堆已空，则你必须点击 **“跳过回合”**，由对手继续。</li>
                </ul>
              </section>

              <section className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 mt-4">
                <h4 className="text-amber-400 font-bold flex items-center mb-1 text-xs">
                  🏆 终极胜利条件
                </h4>
                <p className="text-amber-200/90 text-xs">
                  最先将自己手牌全部出完的一方，即可获得该局《William疯狂8点》的胜利！游戏会自动记录并累加您的胜率，加油赢得更高连胜吧！
                </p>
              </section>
            </div>

            {/* Footer */}
            <div className="mt-6 pt-3 border-t border-slate-800 text-center">
              <button
                onClick={handleClose}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold transition duration-200 text-sm tracking-wide shadow-md"
                id="btn-understand-rules"
              >
                我已了解规则
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

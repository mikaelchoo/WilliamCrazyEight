import React, { useEffect, useRef } from 'react';
import { GameLog } from '../types';
import { Terminal, ScrollText } from 'lucide-react';

interface GameLogConsoleProps {
  logs: GameLog[];
}

export const GameLogConsole: React.FC<GameLogConsoleProps> = ({ logs }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col h-full shadow-lg">
      {/* Console Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center space-x-2 text-slate-200">
          <Terminal className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-semibold tracking-wide font-mono">战局日志 (GAME LOGS)</span>
        </div>
        <ScrollText className="w-3.5 h-3.5 text-slate-500" />
      </div>

      {/* Log Body */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto space-y-1.5 pr-1 text-xs font-mono scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent max-h-[160px] md:max-h-none"
        id="game-logs-scroll-container"
      >
        {logs.length === 0 ? (
          <div className="text-slate-600 italic text-center py-4">
            等待对局开始...
          </div>
        ) : (
          logs.map((log) => {
            let senderColor = 'text-amber-500';
            let senderBg = 'bg-amber-500/10';
            let senderName = '系统';

            if (log.sender === 'PLAYER') {
              senderColor = 'text-sky-400';
              senderBg = 'bg-sky-500/10';
              senderName = '玩家';
            } else if (log.sender === 'AI') {
              senderColor = 'text-rose-400';
              senderBg = 'bg-rose-500/10';
              senderName = '智能AI';
            }

            return (
              <div
                key={log.id}
                className="flex items-start space-x-1.5 py-0.5 border-b border-slate-800/20 hover:bg-slate-800/20 rounded px-1 transition-colors"
                id={`game-log-${log.id}`}
              >
                {/* Timestamp */}
                <span className="text-slate-600 select-none text-[10px] self-center">
                  [{log.timestamp}]
                </span>

                {/* Sender badge */}
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${senderColor} ${senderBg} select-none shrink-0`}>
                  {senderName}
                </span>

                {/* Log message */}
                <span className="text-slate-300 break-words flex-1 leading-normal">
                  {log.message}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

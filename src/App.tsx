import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  HelpCircle,
  Trophy,
  Sparkles,
  ArrowRight,
  User,
  Bot,
  Play,
  Zap,
  Flame,
  Home,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

import { Card, Suit, CardValue, GameStatus, GameStats, GameLog, PlayerType } from './types';
import {
  createDeck,
  shuffleDeck,
  isCardPlayable,
  formatCardName,
  getSuitSymbol,
  getSuitColorClass,
  getSuitName,
  getSuitBgClass
} from './utils/cardUtils';
import { playSound, toggleSound, isSoundEnabled } from './lib/sound';

import { CardComponent } from './components/CardComponent';
import { SuitSelectionModal } from './components/SuitSelectionModal';
import { RulesModal } from './components/RulesModal';
import { GameLogConsole } from './components/GameLogConsole';
import { GameMenu } from './components/GameMenu';

export default function App() {
  // Game state
  const [gameStatus, setGameStatus] = useState<GameStatus>('MENU');
  const [difficulty, setDifficulty] = useState<'normal' | 'smart'>('smart');
  const [soundOn, setSoundOn] = useState<boolean>(true);
  
  const [playerHand, setPlayerHand] = useState<Card[]>([]);
  const [aiHand, setAiHand] = useState<Card[]>([]);
  const [drawPile, setDrawPile] = useState<Card[]>([]);
  const [discardPile, setDiscardPile] = useState<Card[]>([]);
  
  const [activeSuit, setActiveSuit] = useState<Suit | null>(null);
  const [activeValue, setActiveValue] = useState<CardValue | null>(null);
  const [currentTurn, setCurrentTurn] = useState<PlayerType>('PLAYER');
  const [drawCountThisTurn, setDrawCountThisTurn] = useState<number>(0);
  
  const [stats, setStats] = useState<GameStats>({ playerWins: 0, aiWins: 0, gamesPlayed: 0 });
  const [logs, setLogs] = useState<GameLog[]>([]);
  const [aiState, setAiState] = useState<'IDLE' | 'THINKING' | 'DRAWING' | 'PASSING'>('IDLE');
  
  // Modals & overlay controllers
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isSuitModalOpen, setIsSuitModalOpen] = useState<boolean>(false);
  const [selectedWildCard, setSelectedWildCard] = useState<Card | null>(null);
  const [winner, setWinner] = useState<PlayerType | null>(null);
  const [matchTime, setMatchTime] = useState<number>(0); // Match timer in seconds
  
  // Refs to prevent stale closures and clear timers
  const aiTimerRef = useRef<NodeJS.Timeout | null>(null);
  const matchTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync sound setting with synthesizer engine
  useEffect(() => {
    toggleSound(soundOn);
  }, [soundOn]);

  // Load stats from localStorage on mount
  useEffect(() => {
    const savedStats = localStorage.getItem('william_crazy8s_stats');
    if (savedStats) {
      try {
        setStats(JSON.parse(savedStats));
      } catch (e) {
        console.error('Failed to parse saved stats:', e);
      }
    }
  }, []);

  // Save stats helper
  const saveStats = (newStats: GameStats) => {
    setStats(newStats);
    localStorage.setItem('william_crazy8s_stats', JSON.stringify(newStats));
  };

  // Match Duration Timer
  useEffect(() => {
    if (gameStatus === 'PLAYING') {
      setMatchTime(0);
      matchTimerRef.current = setInterval(() => {
        setMatchTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (matchTimerRef.current) {
        clearInterval(matchTimerRef.current);
      }
    }
    return () => {
      if (matchTimerRef.current) clearInterval(matchTimerRef.current);
    };
  }, [gameStatus]);

  // Log adding helper
  const addLog = useCallback((sender: PlayerType | 'SYSTEM', message: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs((prev) => [
      ...prev,
      {
        id: `${Date.now()}_${Math.random()}`,
        timestamp: timeStr,
        sender,
        message,
      },
    ]);
  }, []);

  // Format active match elapsed time helper (e.g. 02:45)
  const formatTime = (totalSeconds: number): string => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Start a new game对局
  const startNewGame = useCallback(() => {
    if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    
    // 1. Generate & shuffle deck
    const freshDeck = shuffleDeck(createDeck());
    
    // 2. Deal 8 cards to Player and AI
    const pHand: Card[] = [];
    const aHand: Card[] = [];
    
    for (let i = 0; i < 8; i++) {
      pHand.push(freshDeck.pop()!);
      aHand.push(freshDeck.pop()!);
    }
    
    // 3. Find first card for Discard Pile (cannot be an 8 wild card)
    let initialDiscardCard: Card | null = null;
    const cardsToReinsert: Card[] = [];
    
    while (freshDeck.length > 0) {
      const top = freshDeck.pop()!;
      if (top.isWild) {
        cardsToReinsert.push(top);
      } else {
        initialDiscardCard = top;
        break;
      }
    }
    
    // If we only have 8s left (practically impossible, but safe-fallback)
    if (!initialDiscardCard) {
      initialDiscardCard = cardsToReinsert.pop()!;
    }
    
    // Put back 8s and reshuffle remaining draw deck
    const finalDrawPile = shuffleDeck([...freshDeck, ...cardsToReinsert]);
    
    // 4. Update core state
    setPlayerHand(pHand);
    setAiHand(aHand);
    setDrawPile(finalDrawPile);
    setDiscardPile([initialDiscardCard]);
    setActiveSuit(initialDiscardCard.suit);
    setActiveValue(initialDiscardCard.value);
    
    setCurrentTurn('PLAYER');
    setDrawCountThisTurn(0);
    setWinner(null);
    setLogs([]);
    setAiState('IDLE');
    setGameStatus('PLAYING');
    
    playSound('shuffle');
    
    // Log initial deal
    addLog('SYSTEM', '♠ 疯狂8点对局开始！发牌员完成洗牌并分发双方 8 张手牌。');
    addLog('SYSTEM', `弃牌堆翻开初始卡牌为：[${formatCardName(initialDiscardCard)}]`);
  }, [addLog]);

  // End Game and record metrics
  const triggerEndGame = useCallback((winnerPlayer: PlayerType) => {
    if (matchTimerRef.current) clearInterval(matchTimerRef.current);
    setWinner(winnerPlayer);
    setGameStatus('GAME_OVER');
    
    const newStats = {
      playerWins: stats.playerWins + (winnerPlayer === 'PLAYER' ? 1 : 0),
      aiWins: stats.aiWins + (winnerPlayer === 'AI' ? 1 : 0),
      gamesPlayed: stats.gamesPlayed + 1,
    };
    saveStats(newStats);
    
    if (winnerPlayer === 'PLAYER') {
      playSound('win');
      addLog('SYSTEM', `🏆 对局结束！恭喜你打完了所有手牌，夺得《William疯狂8点》本局胜利！`);
    } else {
      playSound('lose');
      addLog('SYSTEM', `💀 对局结束！智能AI率先清空了手牌，赢得本局胜利。再接再厉！`);
    }
  }, [stats, addLog]);

  // Player played a Card
  const handlePlayPlayerCard = (card: Card) => {
    if (currentTurn !== 'PLAYER' || gameStatus !== 'PLAYING') return;

    // Validate playability
    const topCard = discardPile[discardPile.length - 1];
    if (!isCardPlayable(card, topCard, activeSuit)) return;

    // Remove from hand
    const nextHand = playerHand.filter((c) => c.id !== card.id);
    setPlayerHand(nextHand);

    // Play 8 (Wild Card)
    if (card.isWild) {
      setSelectedWildCard(card);
      setIsSuitModalOpen(true);
      setGameStatus('SUIT_SELECTION');
      playSound('wild');
      return;
    }

    // Standard card play
    const nextDiscard = [...discardPile, card];
    setDiscardPile(nextDiscard);
    setActiveSuit(card.suit);
    setActiveValue(card.value);
    addLog('PLAYER', `打出了 [${formatCardName(card)}]`);
    playSound('play');

    // Win condition check
    if (nextHand.length === 0) {
      triggerEndGame('PLAYER');
      return;
    }

    // Switch turn
    setCurrentTurn('AI');
    setDrawCountThisTurn(0);
  };

  // Declare suit for Played 8 (Player)
  const handleDeclarePlayerSuit = (declaredSuit: Suit) => {
    if (!selectedWildCard) return;

    const nextDiscard = [...discardPile, selectedWildCard];
    setDiscardPile(nextDiscard);
    setActiveSuit(declaredSuit);
    setActiveValue('8');

    addLog('PLAYER', `打出了 👑 万能 [${formatCardName(selectedWildCard)}]，并将活跃花色宣告为：[${getSuitName(declaredSuit).split(' ')[0]}]`);
    
    // Clear temp holder and close modal
    setSelectedWildCard(null);
    setIsSuitModalOpen(false);
    setGameStatus('PLAYING');

    // Win condition check
    if (playerHand.length === 0) {
      triggerEndGame('PLAYER');
      return;
    }

    // Switch turn to AI
    setCurrentTurn('AI');
    setDrawCountThisTurn(0);
  };

  // Check if player has any playable cards in hand
  const hasPlayableCards = (hand: Card[]): boolean => {
    const topCard = discardPile[discardPile.length - 1];
    return hand.some((card) => isCardPlayable(card, topCard, activeSuit));
  };

  // Player Draws a card
  const handlePlayerDraw = () => {
    if (currentTurn !== 'PLAYER' || gameStatus !== 'PLAYING') return;
    
    // 3 draws limit or empty deck rule
    if (drawCountThisTurn >= 3) {
      addLog('SYSTEM', '你本回合的摸牌次数已达上限（3次），不能继续摸牌！');
      return;
    }

    if (drawPile.length === 0) {
      addLog('SYSTEM', '摸牌堆已空，无法摸牌！请直接跳过回合。');
      return;
    }

    // Check if player has playable cards already - usually standard Crazy 8s requires drawing *only* if no moves are possible
    // Let's allow drawing anytime but prompt them if they have moves to keep game fast-paced
    const topCard = discardPile[discardPile.length - 1];
    const canPlay = hasPlayableCards(playerHand);

    // Draw card
    const nextDrawPile = [...drawPile];
    const drawnCard = nextDrawPile.pop()!;
    const nextHand = [...playerHand, drawnCard];

    setDrawPile(nextDrawPile);
    setPlayerHand(nextHand);
    const newDrawCount = drawCountThisTurn + 1;
    setDrawCountThisTurn(newDrawCount);

    playSound('draw');

    const cardPlayable = isCardPlayable(drawnCard, topCard, activeSuit);
    if (cardPlayable) {
      addLog('PLAYER', `从牌堆摸了一张牌，摸到了可出牌：[${formatCardName(drawnCard)}]！`);
    } else {
      addLog('PLAYER', `从牌堆摸了一张牌。仍不可出。`);
    }
  };

  // Player Passes / Skips turn
  const handlePlayerPass = () => {
    if (currentTurn !== 'PLAYER' || gameStatus !== 'PLAYING') return;

    // Standard rule: can only pass if you have no playable cards AND (have drawn 3 times OR draw pile is empty)
    const canPlay = hasPlayableCards(playerHand);
    const drawPileEmpty = drawPile.length === 0;

    if (canPlay) {
      addLog('SYSTEM', '你手牌中仍有可出的牌，不能直接跳过回合！');
      return;
    }

    if (drawCountThisTurn < 3 && !drawPileEmpty) {
      addLog('SYSTEM', '您本回合还有摸牌机会，请先摸牌直到可出，或连摸 3 次后再跳过！');
      return;
    }

    addLog('PLAYER', '选择跳过本回合 ⏭️');
    playSound('click');
    setCurrentTurn('AI');
    setDrawCountThisTurn(0);
  };

  // AI play execution
  const executeAiPlay = useCallback((card: Card, updatedAiHand: Card[]) => {
    const nextHand = updatedAiHand.filter((c) => c.id !== card.id);
    setAiHand(nextHand);

    const nextDiscard = [...discardPile, card];
    setDiscardPile(nextDiscard);

    // If AI plays an 8 (Wild Card)
    if (card.isWild) {
      // Determine declared suit based on majority suit in AI's remaining hand
      const suitCounts: Record<Suit, number> = { H: 0, D: 0, C: 0, S: 0 };
      nextHand.forEach((c) => {
        if (!c.isWild) suitCounts[c.suit]++;
      });

      // Find suit with maximum count
      let declaredSuit: Suit = 'H';
      let maxCount = -1;
      (Object.keys(suitCounts) as Suit[]).forEach((s) => {
        if (suitCounts[s] > maxCount) {
          maxCount = suitCounts[s];
          declaredSuit = s;
        }
      });

      setActiveSuit(declaredSuit);
      setActiveValue('8');
      addLog('AI', `打出了 👑 万能 [${formatCardName(card)}]，并将活跃花色变更为：[${getSuitName(declaredSuit).split(' ')[0]}]`);
      playSound('wild');

      if (nextHand.length === 0) {
        triggerEndGame('AI');
        return;
      }

      setAiState('IDLE');
      setCurrentTurn('PLAYER');
      setDrawCountThisTurn(0);
    } else {
      // Standard card play
      setActiveSuit(card.suit);
      setActiveValue(card.value);
      addLog('AI', `打出了 [${formatCardName(card)}]`);
      playSound('play');

      if (nextHand.length === 0) {
        triggerEndGame('AI');
        return;
      }

      setAiState('IDLE');
      setCurrentTurn('PLAYER');
      setDrawCountThisTurn(0);
    }
  }, [discardPile, addLog, triggerEndGame]);

  // AI Drawing Routine
  const executeAiDraw = useCallback((drawCount: number, currentAiHand: Card[], currentDrawPile: Card[]) => {
    if (currentDrawPile.length === 0 || drawCount >= 3) {
      // AI must pass
      setAiState('PASSING');
      addLog('AI', `无法出牌，且无可摸牌或摸满 3 次。AI 选择了跳过回合 ⏭️`);
      
      const passTimer = setTimeout(() => {
        setAiState('IDLE');
        setCurrentTurn('PLAYER');
        setDrawCountThisTurn(0);
      }, 1000);
      
      aiTimerRef.current = passTimer;
      return;
    }

    setAiState('DRAWING');
    
    // Perform draw action
    const nextDrawPile = [...currentDrawPile];
    const drawn = nextDrawPile.pop()!;
    const nextHand = [...currentAiHand, drawn];
    
    setDrawPile(nextDrawPile);
    setAiHand(nextHand);
    playSound('draw');
    addLog('AI', '摸了一张牌。');

    // 1s animation pause for drawing realism
    const postDrawTimer = setTimeout(() => {
      const topDiscard = discardPile[discardPile.length - 1];
      const isPlayableNow = isCardPlayable(drawn, topDiscard, activeSuit);

      if (isPlayableNow) {
        // AI immediately plays the newly drawn card if playable!
        executeAiPlay(drawn, nextHand);
      } else {
        // Draw again recursively
        executeAiDraw(drawCount + 1, nextHand, nextDrawPile);
      }
    }, 1200);

    aiTimerRef.current = postDrawTimer;
  }, [discardPile, activeSuit, addLog, executeAiPlay]);

  // Core AI Turn triggers
  useEffect(() => {
    if (gameStatus !== 'PLAYING' || currentTurn !== 'AI') return;

    setAiState('THINKING');

    const thinkingTimer = setTimeout(() => {
      const topDiscardCard = discardPile[discardPile.length - 1];
      const playable = aiHand.filter((card) => isCardPlayable(card, topDiscardCard, activeSuit));

      if (playable.length > 0) {
        // AI has playable card(s)
        let cardToPlay = playable[0];

        if (difficulty === 'smart') {
          // Smart AI logic:
          // 1. Save Wild "8" card as last resort if there are non-8 alternatives
          const nonWilds = playable.filter((c) => !c.isWild);
          if (nonWilds.length > 0) {
            // Find non-wild card of the suit we have most of in hand
            const suitCounts: Record<Suit, number> = { H: 0, D: 0, C: 0, S: 0 };
            aiHand.forEach((c) => {
              if (!c.isWild) suitCounts[c.suit]++;
            });
            
            nonWilds.sort((a, b) => suitCounts[b.suit] - suitCounts[a.suit]);
            cardToPlay = nonWilds[0];
          } else {
            cardToPlay = playable[0]; // Play the wild card since no other move exists
          }
        } else {
          // Normal AI logic: pick a random playable card
          cardToPlay = playable[Math.floor(Math.random() * playable.length)];
        }

        executeAiPlay(cardToPlay, aiHand);
      } else {
        // No playable moves: Start AI drawing sequence
        executeAiDraw(0, aiHand, drawPile);
      }
    }, 1400);

    aiTimerRef.current = thinkingTimer;

    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    };
  }, [gameStatus, currentTurn, aiHand, discardPile, activeSuit, difficulty, executeAiPlay, executeAiDraw, drawPile]);

  // Clean timers on unmount
  useEffect(() => {
    return () => {
      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
      if (matchTimerRef.current) clearInterval(matchTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between select-none relative overflow-x-hidden">
      
      {/* Background radial highlight felt effect */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.18)_0%,rgba(15,23,42,0)_70%)] pointer-events-none" />

      {/* Header Bar */}
      <header className="bg-slate-900/80 border-b border-slate-800/80 backdrop-blur-md py-4 px-6 z-10 sticky top-0 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo Title */}
          <div
            onClick={() => setGameStatus('MENU')}
            className="flex items-center space-x-3 cursor-pointer group"
            id="logo-brand"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center shadow-md shadow-amber-500/10 group-hover:scale-105 transition-all">
              <span className="text-slate-950 font-extrabold text-lg">8</span>
            </div>
            <div>
              <h2 className="font-bold text-white tracking-wide text-sm md:text-base font-sans flex items-center">
                William疯狂8点
                <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-mono uppercase font-bold tracking-wider hidden sm:inline">
                  Crazy 8s
                </span>
              </h2>
              <p className="text-[10px] text-slate-500 font-mono hidden sm:block">
                CHALLENGE THE INTELLIGENT BOT
              </p>
            </div>
          </div>

          {/* Active Timer & Difficulty Badge (Only when playing) */}
          {gameStatus === 'PLAYING' && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-950/60 border border-slate-800/60 rounded-full text-xs font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-400">{formatTime(matchTime)}</span>
              </div>
              <div className="hidden md:flex items-center space-x-1 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full text-[11px] font-bold text-amber-400">
                <Flame className="w-3.5 h-3.5 mr-1" />
                <span>{difficulty === 'smart' ? '大师级狂暴 AI' : '普通智能 AI'}</span>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setSoundOn(!soundOn)}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 text-slate-400 hover:text-white transition focus:outline-none"
              title={soundOn ? '静音' : '开音效'}
              id="header-sound-btn"
            >
              {soundOn ? <Volume2 className="w-4 h-4 text-sky-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button
              onClick={() => setIsRulesOpen(true)}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 text-slate-400 hover:text-white transition focus:outline-none"
              title="规则指南"
              id="header-rules-btn"
            >
              <HelpCircle className="w-4 h-4 text-slate-300" />
            </button>
            {gameStatus !== 'MENU' && (
              <button
                onClick={() => setGameStatus('MENU')}
                className="px-3 py-1.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 text-slate-400 hover:text-white text-xs font-semibold transition flex items-center space-x-1 focus:outline-none"
                id="header-home-btn"
              >
                <Home className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">主菜单</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 flex items-center justify-center z-10">
        <AnimatePresence mode="wait">
          
          {/* Start Menu View */}
          {gameStatus === 'MENU' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full flex justify-center"
            >
              <GameMenu
                stats={stats}
                difficulty={difficulty}
                setDifficulty={setDifficulty}
                soundOn={soundOn}
                setSoundOn={setSoundOn}
                onStartGame={startNewGame}
                onOpenRules={() => setIsRulesOpen(true)}
              />
            </motion.div>
          )}

          {/* Playing Field View */}
          {gameStatus === 'PLAYING' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left/Game Area - 8 columns on large screens */}
              <div className="lg:col-span-8 flex flex-col justify-between bg-emerald-950/40 border border-slate-800/60 p-4 md:p-6 rounded-3xl relative min-h-[640px] md:min-h-[680px] shadow-inner">
                
                {/* Emerald Felt Visual Accents */}
                <div className="absolute inset-4 border border-dashed border-emerald-500/10 rounded-2xl pointer-events-none" />

                {/* 1. Opponent Row (AI Hand) */}
                <div className="flex flex-col items-center space-y-2 relative" id="ai-panel">
                  <div className="flex items-center space-x-2 bg-slate-900/80 border border-slate-800/80 px-3 py-1.5 rounded-full shadow-md">
                    <Bot className={`w-4 h-4 ${aiState !== 'IDLE' ? 'text-amber-500 animate-bounce' : 'text-slate-400'}`} />
                    <span className="text-xs font-semibold text-slate-200">
                      William {difficulty === 'smart' ? '狂暴大师 Bot' : '普通 Bot'}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                    <span className="text-xs font-bold text-amber-400 font-mono">
                      手牌: {aiHand.length}
                    </span>
                  </div>

                  {/* AI Cards Stack */}
                  <div className="flex items-center justify-center max-w-full overflow-x-auto py-2 -space-x-12 sm:-space-x-10">
                    {aiHand.map((card, index) => (
                      <div
                        key={card.id}
                        style={{
                          transform: `rotate(${(index - (aiHand.length - 1) / 2) * 2.5}deg)`,
                          transformOrigin: 'bottom center',
                        }}
                        className="transition-transform duration-300"
                      >
                        <CardComponent card={card} isFaceUp={false} size="sm" />
                      </div>
                    ))}
                  </div>

                  {/* AI Turn States Notification */}
                  {currentTurn === 'AI' && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="absolute -bottom-6 flex items-center space-x-1 px-3 py-1 bg-amber-500 text-slate-950 text-xs font-bold rounded-full shadow-lg border border-amber-400"
                    >
                      <Sparkles className="w-3.5 h-3.5 animate-spin mr-1" />
                      <span>
                        {aiState === 'THINKING' && 'AI 正在审视手牌并思考...'}
                        {aiState === 'DRAWING' && 'AI 手中无可出牌，正在摸牌...'}
                        {aiState === 'PASSING' && 'AI 摸牌完毕仍无可出牌，选择跳过...'}
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* 2. Center Table (Draw Pile & Discard Pile) */}
                <div className="flex flex-col items-center justify-center my-8 relative" id="center-board">
                  
                  {/* Status Overlay indicating active values and declared suits */}
                  <div className="mb-5 text-center px-4 py-2.5 bg-slate-900/90 border border-slate-800 rounded-2xl max-w-md shadow-lg">
                    <div className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">当前主导局面 (ACTIVE CONSTRAINTS)</div>
                    <div className="flex items-center justify-center space-x-3 mt-1.5">
                      <div className={`px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center space-x-1.5 ${getSuitBgClass(activeSuit || 'H')}`}>
                        <span className="text-lg select-none leading-none">{getSuitSymbol(activeSuit || 'H')}</span>
                        <span>{getSuitName(activeSuit || 'H').split(' ')[0]}</span>
                      </div>
                      <span className="text-slate-600 font-bold font-mono">/</span>
                      <div className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800/80 text-xs font-bold text-slate-200 flex items-center space-x-1">
                        <span>点数:</span>
                        <span className="text-amber-400 font-mono text-sm">{activeValue === '8' ? '8 (万能)' : activeValue}</span>
                      </div>
                    </div>
                    {/* Golden banner if wild card was played */}
                    {activeValue === '8' && (
                      <div className="mt-2 text-[10px] text-amber-400 font-semibold animate-pulse flex items-center justify-center">
                        <Sparkles className="w-3 h-3 mr-1" />
                        <span>狂暴 8 点！目前花色由对方指定</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-center space-x-10 md:space-x-16">
                    
                    {/* Draw Pile Column */}
                    <div className="flex flex-col items-center space-y-2">
                      <div className="text-[10px] font-semibold text-slate-400 font-mono tracking-wider">摸牌堆</div>
                      {drawPile.length > 0 ? (
                        <div className="relative group">
                          {/* Card stacked visual layer effect */}
                          {drawPile.length > 1 && (
                            <div className="absolute top-1 left-1 w-16 h-24 sm:w-24 sm:h-36 bg-slate-800 rounded-lg shadow-md border border-slate-700 pointer-events-none -z-10 translate-y-1 translate-x-1 opacity-70" />
                          )}
                          <CardComponent
                            card={drawPile[drawPile.length - 1]}
                            isFaceUp={false}
                            size="md"
                            onClick={currentTurn === 'PLAYER' && drawCountThisTurn < 3 ? handlePlayerDraw : undefined}
                          />
                          {/* Hover hint */}
                          {currentTurn === 'PLAYER' && drawCountThisTurn < 3 && (
                            <div className="absolute inset-0 bg-amber-500/0 group-hover:bg-amber-500/5 transition rounded-lg flex items-center justify-center pointer-events-none">
                              <span className="px-2 py-1 bg-amber-500 text-slate-950 font-bold text-[10px] rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                                摸牌 ({3 - drawCountThisTurn}次)
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="w-16 h-24 sm:w-24 sm:h-36 border-2 border-dashed border-slate-800 rounded-lg flex items-center justify-center text-slate-700 bg-slate-900/20 text-center text-xs p-2">
                          牌堆空
                        </div>
                      )}
                      <span className="text-[10px] text-slate-500 font-mono font-bold">
                        剩余: {drawPile.length} 张
                      </span>
                    </div>

                    {/* Discard Pile Column */}
                    <div className="flex flex-col items-center space-y-2">
                      <div className="text-[10px] font-semibold text-slate-400 font-mono tracking-wider">弃牌堆</div>
                      {discardPile.length > 0 ? (
                        <div className="relative">
                          {/* Card stacked visual layers */}
                          {discardPile.length > 1 && (
                            <div className="absolute -top-1 -left-1 w-16 h-24 sm:w-24 sm:h-36 bg-slate-100/10 rounded-lg shadow-sm border border-slate-800 pointer-events-none -z-10 rotate-3" />
                          )}
                          <CardComponent
                            card={discardPile[discardPile.length - 1]}
                            isFaceUp={true}
                            size="md"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-24 sm:w-24 sm:h-36 border border-slate-800 rounded-lg bg-slate-900/10" />
                      )}
                      <span className="text-[10px] text-slate-500 font-mono font-bold">
                        累计已弃: {discardPile.length} 张
                      </span>
                    </div>

                  </div>
                </div>

                {/* 3. Player Row (Player Hand) */}
                <div className="flex flex-col items-center space-y-3" id="player-panel">
                  
                  {/* Player Hand Instructions banner */}
                  <div className="flex items-center justify-between w-full border-t border-slate-800/50 pt-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-sky-400" />
                      </div>
                      <span className="text-xs font-bold text-slate-200">
                        你的手牌 ({playerHand.length}张)
                      </span>
                    </div>

                    {/* Dynamic helper prompts */}
                    <div className="text-xs font-medium">
                      {currentTurn === 'PLAYER' ? (
                        <span className="text-sky-400 flex items-center space-x-1 font-semibold animate-pulse">
                          <span>你的回合：请选择手牌中高亮的高能卡牌打出，或摸牌</span>
                          <ArrowRight className="w-3 h-3 text-sky-400" />
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          AI 正在行动，请稍候...
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Player Cards Stack */}
                  <div className="w-full flex items-center justify-center overflow-x-auto py-5 px-3 min-h-[160px] scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                    {playerHand.length === 0 ? (
                      <div className="text-slate-500 italic text-sm">手牌为空</div>
                    ) : (
                      <div className="flex items-center -space-x-8 sm:-space-x-6 hover:-space-x-3 transition-all duration-300">
                        {playerHand.map((card, index) => {
                          const playable = currentTurn === 'PLAYER' && isCardPlayable(card, discardPile[discardPile.length - 1], activeSuit);
                          return (
                            <div
                              key={card.id}
                              style={{
                                transform: `rotate(${(index - (playerHand.length - 1) / 2) * 1.5}deg)`,
                                transformOrigin: 'bottom center',
                              }}
                              className="transition-transform duration-300"
                            >
                              <CardComponent
                                card={card}
                                isFaceUp={true}
                                isPlayable={playable}
                                onClick={() => handlePlayPlayerCard(card)}
                                size="md"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Player Actions Footer bar */}
                  {currentTurn === 'PLAYER' && (
                    <div className="flex items-center space-x-3 w-full justify-center">
                      
                      {/* Highlight draw helper button */}
                      {!hasPlayableCards(playerHand) && drawCountThisTurn < 3 && (
                        <button
                          onClick={handlePlayerDraw}
                          className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs md:text-sm tracking-wide transition shadow-lg shadow-amber-500/10 flex items-center space-x-1 focus:outline-none"
                          id="action-must-draw"
                        >
                          <Zap className="w-4 h-4 fill-slate-950 animate-bounce" />
                          <span>无牌可出，请摸牌 ({3 - drawCountThisTurn}/3次)</span>
                        </button>
                      )}

                      {/* Playable pass button */}
                      {(!hasPlayableCards(playerHand) && (drawCountThisTurn >= 3 || drawPile.length === 0)) && (
                        <button
                          onClick={handlePlayerPass}
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-bold text-xs md:text-sm tracking-wide transition shadow-lg shadow-red-500/20 flex items-center space-x-1.5 focus:outline-none"
                          id="action-skip-turn"
                        >
                          <span>跳 过 此 回 合 (Skip)</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}

                    </div>
                  )}

                </div>

              </div>

              {/* Right Sidebar - 4 columns on large screens for Console & Stats */}
              <div className="lg:col-span-4 flex flex-col space-y-4 h-full">
                
                {/* 1. Game Logs */}
                <div className="flex-1 min-h-[220px] lg:min-h-[350px]">
                  <GameLogConsole logs={logs} />
                </div>

                {/* 2. Mini Controls & Stats */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-semibold text-slate-300 font-mono">战绩与对局信息</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 font-mono">STATS</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/40">
                      <div className="text-[10px] text-slate-500 font-mono">你的胜率</div>
                      <div className="text-sm font-bold text-sky-400 mt-0.5">
                        {stats.gamesPlayed > 0 ? Math.round((stats.playerWins / stats.gamesPlayed) * 100) : 0}%
                      </div>
                    </div>
                    <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-800/40">
                      <div className="text-[10px] text-slate-500 font-mono">总局数</div>
                      <div className="text-sm font-bold text-amber-400 mt-0.5">{stats.gamesPlayed} 局</div>
                    </div>
                  </div>

                  {/* Reset & Reshuffle buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={startNewGame}
                      className="flex-1 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition flex items-center justify-center space-x-1 shadow focus:outline-none"
                      id="action-restart-match"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-950" />
                      <span>重新洗牌发牌</span>
                    </button>
                    <button
                      onClick={() => setGameStatus('MENU')}
                      className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700/60 text-xs font-medium transition focus:outline-none"
                      id="action-back-to-menu"
                    >
                      返回
                    </button>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* Game Over Screen Overlay */}
          {gameStatus === 'GAME_OVER' && (
            <motion.div
              key="gameover"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl text-center relative overflow-hidden"
              id="game-over-panel"
            >
              {/* Confetti Visual Accent */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-amber-400 to-rose-500 animate-pulse" />

              <div className="mb-6 mt-2 inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-950/60 shadow-inner">
                {winner === 'PLAYER' ? (
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                    <CheckCircle className="w-7 h-7 text-emerald-400" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
                    <AlertCircle className="w-7 h-7 text-rose-400" />
                  </div>
                )}
              </div>

              <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2">
                {winner === 'PLAYER' ? '🏆 恭喜您赢得胜利！' : '💀 胜败乃兵家常事'}
              </h2>
              
              <p className="text-sm text-slate-400 max-w-xs mx-auto mb-6">
                {winner === 'PLAYER'
                  ? '精妙的策略！你成功理清了手中的疯狂8点纸牌。'
                  : '智能机器人Bot运气或策略更胜一筹，再开一局找回场子吧！'}
              </p>

              {/* Show Stats */}
              <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-4 mb-6 text-left">
                <div className="text-[10px] text-slate-500 font-mono tracking-widest mb-3 text-center uppercase">
                  当前历史总比分 (SERIES SCORE)
                </div>
                <div className="flex justify-between items-center px-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-sky-400">玩家 (YOU)</span>
                  </div>
                  <span className="text-lg font-bold text-white font-mono">{stats.playerWins}</span>
                </div>
                <div className="h-px bg-slate-800/60 my-2" />
                <div className="flex justify-between items-center px-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-rose-400">智能 AI (BOT)</span>
                  </div>
                  <span className="text-lg font-bold text-white font-mono">{stats.aiWins}</span>
                </div>
              </div>

              {/* Reset Controls */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setGameStatus('MENU')}
                  className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 font-semibold text-sm transition focus:outline-none"
                  id="game-over-home-btn"
                >
                  返回主菜单
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startNewGame}
                  className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 font-extrabold text-slate-950 text-sm tracking-wide shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all focus:outline-none"
                  id="game-over-retry-btn"
                >
                  再来一局
                </motion.button>
              </div>

              <div className="mt-6 text-[9px] text-slate-600 font-mono">
                本局耗时: {formatTime(matchTime)}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Dynamic Overlay Dialog Modals */}
      
      {/* 1. Suit Selection Overlay Modal */}
      <SuitSelectionModal
        isOpen={isSuitModalOpen}
        onSelect={handleDeclarePlayerSuit}
      />

      {/* 2. Help Rules Info Modal */}
      <RulesModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
      />

      {/* Footer Branding */}
      <footer className="py-4 text-center text-[10px] text-slate-600 font-mono border-t border-slate-900 bg-slate-950/40">
        WILLIAM CRAZY EIGHTS • POWERED BY REACT & TAILWIND CSS • © {new Date().getFullYear()}
      </footer>

    </div>
  );
}

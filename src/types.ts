export type Suit = 'H' | 'D' | 'C' | 'S'; // Hearts, Diamonds, Clubs, Spades
export type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string;
  suit: Suit;
  value: CardValue;
  isWild: boolean;
}

export type GameStatus = 'MENU' | 'PLAYING' | 'SUIT_SELECTION' | 'GAME_OVER' | 'RULES';

export interface GameStats {
  playerWins: number;
  aiWins: number;
  gamesPlayed: number;
}

export type PlayerType = 'PLAYER' | 'AI';

export interface GameLog {
  id: string;
  timestamp: string;
  sender: PlayerType | 'SYSTEM';
  message: string;
}

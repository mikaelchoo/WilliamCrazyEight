import { Card, Suit, CardValue } from '../types';

export const SUITS: Suit[] = ['H', 'D', 'C', 'S'];
export const VALUES: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// Get suit symbols
export function getSuitSymbol(suit: Suit): string {
  switch (suit) {
    case 'H': return '♥';
    case 'D': return '♦';
    case 'C': return '♣';
    case 'S': return '♠';
  }
}

// Get suit name in Chinese
export function getSuitName(suit: Suit): string {
  switch (suit) {
    case 'H': return '红心 (Hearts)';
    case 'D': return '方块 (Diamonds)';
    case 'C': return '梅花 (Clubs)';
    case 'S': return '黑桃 (Spades)';
  }
}

// Get card color class
export function getSuitColorClass(suit: Suit): string {
  return suit === 'H' || suit === 'D' ? 'text-rose-500' : 'text-slate-800';
}

// Get suit bg color for badges
export function getSuitBgClass(suit: Suit): string {
  switch (suit) {
    case 'H': return 'bg-rose-50 text-rose-600 border-rose-200';
    case 'D': return 'bg-amber-50 text-amber-600 border-amber-200';
    case 'C': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
    case 'S': return 'bg-indigo-50 text-indigo-600 border-indigo-200';
  }
}

// Create standard 52-card deck
export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const value of VALUES) {
      deck.push({
        id: `${suit}_${value}`,
        suit,
        value,
        isWild: value === '8',
      });
    }
  }
  return deck;
}

// Shuffle cards using Fisher-Yates algorithm
export function shuffleDeck(deck: Card[]): Card[] {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
}

// Check if a card can be played on the discard pile
export function isCardPlayable(card: Card, topDiscardCard: Card | null, activeSuit: Suit | null): boolean {
  if (!topDiscardCard || !activeSuit) return false;
  
  // Wild card (8) is always playable!
  if (card.isWild) return true;
  
  // Card is playable if it matches either the current active suit or the top card's value
  return card.suit === activeSuit || card.value === topDiscardCard.value;
}

// Format card for display (e.g. 红心 A)
export function formatCardName(card: Card): string {
  const valueDisplay = card.value === 'A' ? 'A' : card.value === 'J' ? 'J' : card.value === 'Q' ? 'Q' : card.value === 'K' ? 'K' : card.value;
  let suitChinese = '';
  switch (card.suit) {
    case 'H': suitChinese = '红桃'; break;
    case 'D': suitChinese = '方块'; break;
    case 'C': suitChinese = '梅花'; break;
    case 'S': suitChinese = '黑桃'; break;
  }
  return `${suitChinese} ${valueDisplay}`;
}

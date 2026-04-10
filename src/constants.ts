export const BOARD_SIZE = 10;
export const TOTAL_CELLS = BOARD_SIZE * BOARD_SIZE;

export const LADDERS: Record<number, number> = {
  4: 14,
  9: 31,
  20: 38,
  28: 84,
  40: 59,
  51: 67,
  63: 81,
  71: 91,
};

export const SNAKES: Record<number, number> = {
  17: 7,
  54: 34,
  62: 18,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  99: 78,
};

export type PlayerType = 'human' | 'ai';

export interface Player {
  id: number;
  name: string;
  color: string;
  icon: string;
  position: number; // 1 to 100
  type: PlayerType;
  animationType?: 'normal' | 'snake' | 'ladder';
}

export const INITIAL_PLAYERS: Player[] = [
  { id: 1, name: 'Player 1', color: '#ef4444', icon: 'User', position: 1, type: 'human' },
  { id: 2, name: 'Player 2', color: '#3b82f6', icon: 'Bot', position: 1, type: 'human' },
];


export enum GameCategory {
  REFLEX = 'Reflexo',
  ATTENTION = 'Atenção',
  MEMORY = 'Memória',
  CONTROL = 'Controle',
  MIXED = 'Misto'
}

export enum Medal {
  GOLD = 'GOLD',
  SILVER = 'SILVER',
  BRONZE = 'BRONZE',
  NONE = 'NONE'
}

export interface GameResult {
  score: number; // Lower is better for time, Higher for count
  medal: Medal;
  percentile: number; // 0-100
  completedAt: string; // ISO date
}

export interface DifficultyParams {
  level: 'EASY' | 'NORMAL' | 'HARD' | 'EXPERT';
  timeLimit?: number;      // Max time to complete (ms)
  targetTime?: number;     // For precision games (ms)
  itemCount?: number;      // Number of items in grid/sequence
  speed?: number;          // Speed factor (0-10)
  distraction?: boolean;   // Enable distractions
  sequenceLength?: number; // Length of sequence to memorize
  tolerance?: number;      // Margin of error (ms)
  rounds?: number;         // Number of rounds to complete the challenge
}

export interface DailyChallenge {
  id: string;
  category: GameCategory;
  name: string;
  description: string;
  instruction: string;
  baseDifficulty: number; // 1-3
}

export interface UserState {
  streak: number;
  bestStreak: number;
  lastPlayedDate: string | null; // "YYYY-MM-DD"
  history: Record<string, GameResult>; // Date -> Result
}

export interface RankEntry {
  id: string;
  name: string;
  score: number;
  rank: number;
  streak: number;
  isUser: boolean;
  avatarColor: string;
  country: string;
}

export type AdType = 'BANNER' | 'INTERSTITIAL' | 'REWARDED';

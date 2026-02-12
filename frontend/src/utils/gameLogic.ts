
import { GameCategory, DailyChallenge, DifficultyParams, UserState } from '../types';

// Deterministic random generator based on seed (date)
const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

// --- EXPANDED CHALLENGE LIST (20 Games) ---
export const challenges: DailyChallenge[] = [
  // --- REFLEX (Múltiplas Rodadas) ---
  { id: 'reflex_green', category: GameCategory.REFLEX, name: 'Maratona de Reflexo', description: 'Mantenha o foco.', instruction: 'Reaja ao VERDE 5 vezes seguidas. Sua média define a pontuação.', baseDifficulty: 1 },
  { id: 'reflex_shape', category: GameCategory.REFLEX, name: 'Metamorfose', description: 'Olhos atentos.', instruction: 'Toque quando a forma mudar. São 3 rodadas.', baseDifficulty: 2 },
  { id: 'reflex_double', category: GameCategory.REFLEX, name: 'Toque Duplo X3', description: 'Agilidade máxima.', instruction: 'Dê toques duplos rápidos quando o sinal aparecer. Repita 3 vezes.', baseDifficulty: 3 },
  { id: 'reflex_color_word', category: GameCategory.REFLEX, name: 'Leitura Rápida', description: 'Não se confunda.', instruction: 'Toque apenas se a palavra for "VAI". Complete 5 acertos.', baseDifficulty: 2 },
  { id: 'reflex_circle', category: GameCategory.REFLEX, name: 'Tiro ao Alvo', description: 'Pegue os alvos.', instruction: 'Acerte 5 alvos que aparecem aleatoriamente.', baseDifficulty: 1 },
  { id: 'reflex_disappear', category: GameCategory.REFLEX, name: 'Caça Fantasma', description: 'Rápido!', instruction: 'Toque em 5 alvos brancos antes que sumam.', baseDifficulty: 2 },
  
  // --- ATTENTION (Grids Maiores ou Múltiplos) ---
  { id: 'attention_numbers', category: GameCategory.ATTENTION, name: 'Grade Numérica', description: 'Ordem crescente.', instruction: 'Toque em TODOS os números em ordem (Grade Grande).', baseDifficulty: 1 },
  { id: 'attention_letters', category: GameCategory.ATTENTION, name: 'Sopa de Letras', description: 'Ordem alfabética.', instruction: 'Encontre o alfabeto inteiro na bagunça.', baseDifficulty: 2 },
  { id: 'attention_odd', category: GameCategory.ATTENTION, name: 'O Intruso x5', description: 'Ache o diferente.', instruction: 'Encontre o emoji diferente em 5 tabuleiros seguidos.', baseDifficulty: 1 },
  { id: 'attention_count', category: GameCategory.ATTENTION, name: 'Contabilidade', description: 'Quantos eram?', instruction: 'Você verá 3 grupos de formas. Conte todos corretamente.', baseDifficulty: 2 },
  { id: 'attention_stroop', category: GameCategory.ATTENTION, name: 'Desafio das Cores', description: 'Foco total.', instruction: 'Acerte a COR do texto 10 vezes seguidas.', baseDifficulty: 3 },
  
  // --- MEMORY (Progressivo) ---
  { id: 'memory_simon', category: GameCategory.MEMORY, name: 'Simon Diz...', description: 'Siga o mestre.', instruction: 'Complete 3 sequências de dificuldade crescente.', baseDifficulty: 2 },
  { id: 'memory_position', category: GameCategory.MEMORY, name: 'Memória Fotográfica', description: 'Onde estavam?', instruction: 'Memorize as posições em 3 rodadas diferentes.', baseDifficulty: 2 },
  { id: 'memory_numbers', category: GameCategory.MEMORY, name: 'Senha Segura', description: 'Decore o número.', instruction: 'Memorize e digite 3 senhas cada vez maiores.', baseDifficulty: 2 },
  { id: 'memory_path', category: GameCategory.MEMORY, name: 'Labirinto Mental', description: 'Siga a linha.', instruction: 'Repita o caminho desenhado. 3 Fases.', baseDifficulty: 3 },
  { id: 'memory_missing', category: GameCategory.MEMORY, name: 'Detetive Visual', description: 'Quem sumiu?', instruction: 'Identifique o item removido em 3 cenários.', baseDifficulty: 1 },

  // --- CONTROL (Tempos Longos) ---
  { id: 'control_hold', category: GameCategory.CONTROL, name: 'Monge Shaolin', description: 'Segure firme.', instruction: 'Mantenha o botão pressionado por todo o tempo sem soltar.', baseDifficulty: 1 },
  { id: 'control_donottouch', category: GameCategory.CONTROL, name: 'Paciência de Ouro', description: 'Não toque!', instruction: 'Não toque na tela. O tempo será longo.', baseDifficulty: 1 },
  { id: 'control_precise', category: GameCategory.CONTROL, name: 'Cronômetro Humano', description: 'Precisão temporal.', instruction: 'Pare o cronômetro exatamente no alvo (3 tentativas).', baseDifficulty: 3 },
  { id: 'control_trace', category: GameCategory.CONTROL, name: 'Cirurgia', description: 'Mãos firmes.', instruction: 'Guie o ponto pelo caminho longo sem sair da borda.', baseDifficulty: 2 },
];

export const getDailyChallenge = (): DailyChallenge => {
  const today = new Date();
  const start = new Date(today.getFullYear(), 0, 0);
  const diff = today.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  
  const index = dayOfYear % challenges.length;
  return challenges[index];
};

export const getChallengeById = (id: string): DailyChallenge | undefined => {
  return challenges.find(c => c.id === id);
};

export const getTodayDateKey = (): string => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

export const calculatePercentile = (score: number, gameId: string): number => {
  const randomFactor = Math.random() * 15;
  let base = 75; 
  return Math.min(99, Math.floor(base + randomFactor));
};

// --- DYNAMIC DIFFICULTY SYSTEM (UPDATED FOR LONGER SESSIONS) ---
export const getDifficultyParams = (streak: number, gameId: string): DifficultyParams => {
  let tier: 'EASY' | 'NORMAL' | 'HARD' | 'EXPERT' = 'EASY';
  
  if (streak >= 26) tier = 'EXPERT';
  else if (streak >= 11) tier = 'HARD';
  else if (streak >= 4) tier = 'NORMAL';

  const params: DifficultyParams = { level: tier };

  switch (gameId) {
    // --- REFLEX (Increased Rounds) ---
    case 'reflex_green':
    case 'reflex_shape':
    case 'reflex_double':
    case 'reflex_color_word':
      params.targetTime = tier === 'EASY' ? 600 : tier === 'NORMAL' ? 450 : tier === 'HARD' ? 380 : 300;
      params.rounds = tier === 'EASY' ? 3 : 5; // User must succeed 3 to 5 times
      break;
    
    case 'reflex_circle':
    case 'reflex_disappear':
      params.targetTime = tier === 'EASY' ? 2500 : tier === 'NORMAL' ? 1800 : 1200; 
      params.rounds = tier === 'EASY' ? 5 : 8; // More targets to hit
      break;

    // --- ATTENTION (Increased Items/Rounds) ---
    case 'attention_numbers':
    case 'attention_letters':
      // Much larger grids to keep user engaged longer
      params.itemCount = tier === 'EASY' ? 15 : tier === 'NORMAL' ? 20 : tier === 'HARD' ? 25 : 30;
      break;
    
    case 'attention_odd':
    case 'attention_match':
    case 'attention_stroop':
      params.itemCount = tier === 'EASY' ? 12 : 20; // Grid density
      params.rounds = tier === 'EASY' ? 3 : 5; // Must clear 3 to 5 boards
      break;

    case 'attention_count':
      params.speed = tier === 'EASY' ? 2000 : tier === 'NORMAL' ? 1500 : 1000;
      params.itemCount = tier === 'EASY' ? 6 : 15; 
      params.rounds = 3; // 3 Counting challenges
      break;

    // --- MEMORY (Progressive Difficulty) ---
    case 'memory_simon':
    case 'memory_numbers':
    case 'memory_position':
    case 'memory_path':
    case 'memory_missing':
      params.sequenceLength = tier === 'EASY' ? 3 : 4; // Starting length
      params.rounds = 3; // 3 Progressive levels (Length N, N+1, N+2)
      break;

    // --- CONTROL (Longer Durations) ---
    case 'control_hold':
    case 'control_donottouch':
      // Increased from 5s to 10-25s
      params.targetTime = tier === 'EASY' ? 10000 : tier === 'NORMAL' ? 15000 : 25000;
      break;

    case 'control_precise':
      params.targetTime = tier === 'EASY' ? 5000 : 8000;
      params.tolerance = tier === 'EASY' ? 500 : 200;
      params.rounds = 3; // Best of 3
      break;
      
    case 'control_trace':
      params.targetTime = tier === 'EASY' ? 10000 : 20000;
      params.speed = tier === 'EASY' ? 3 : 5;
      break;
  }

  return params;
};

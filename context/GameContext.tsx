
import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { UserState, GameResult, DailyChallenge, DifficultyParams } from '../types';
import { getTodayDateKey, getDailyChallenge, challenges, getDifficultyParams, calculatePercentile } from '../utils/gameLogic';
import { usersService } from '../services/users.service';
import { resultsService } from '../services/results.service';

interface GameContextType {
  userState: UserState;
  userId: string;
  dailyChallenge: DailyChallenge;
  difficultyParams: DifficultyParams;
  todayResult: GameResult | null;
  saveResult: (result: Omit<GameResult, 'percentile' | 'completedAt'>) => Promise<void>;
  unlockRetry: () => void;
  recoverStreak: () => void;
  resetGame: () => void;
  debugSelectChallenge: (id: string) => void;
}

const defaultState: UserState = {
  streak: 0,
  bestStreak: 0,
  lastPlayedDate: null,
  history: {},
};

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userState, setUserState] = useState<UserState>(defaultState);
  const [userId, setUserId] = useState<string>('');
  const [todayResult, setTodayResult] = useState<GameResult | null>(null);
  const [overrideChallengeId, setOverrideChallengeId] = useState<string | null>(null);
  
  // Ref para evitar chamadas duplas de registro em StrictMode
  const isRegistering = useRef(false);

  const defaultDaily = getDailyChallenge();
  
  const dailyChallenge = overrideChallengeId 
    ? (challenges.find(c => c.id === overrideChallengeId) || defaultDaily)
    : defaultDaily;

  const todayKey = getTodayDateKey();

  // 1. Inicialização: Carregar User ID e Registrar
  useEffect(() => {
    const initUser = async () => {
      let storedId = localStorage.getItem('desafio_user_id');
      const savedState = localStorage.getItem('desafio_dia_state');

      // Restaurar estado local
      if (savedState) {
        try {
          const parsed = JSON.parse(savedState);
          setUserState(parsed);
          if (parsed.history && parsed.history[todayKey]) {
            setTodayResult(parsed.history[todayKey]);
          }
          checkStreak(parsed);
        } catch (e) {
          console.error("Failed to load save", e);
        }
      }

      // Gerar UUID se não existir
      if (!storedId) {
        storedId = crypto.randomUUID();
        localStorage.setItem('desafio_user_id', storedId);
      }
      setUserId(storedId);

      // Registrar no backend (Fire & Forget, mas logando erro)
      if (!isRegistering.current) {
        isRegistering.current = true;
        try {
           // Em produção real, poderíamos verificar uma flag 'is_registered' no localStorage antes de chamar
           // mas a rota é idempotente (getOrCreate).
           await usersService.register(storedId);
           console.log("User synced with backend");
        } catch (error) {
           console.error("Backend registration failed (offline?):", error);
        }
      }
    };

    initUser();
  }, []);

  // Save to local storage whenever state changes
  useEffect(() => {
    console.log("Chamando registro...");
    localStorage.setItem('desafio_dia_state', JSON.stringify(userState));
  }, [userState]);

  const checkStreak = (state: UserState) => {
    if (!state.lastPlayedDate) return;
    
    const last = new Date(state.lastPlayedDate);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = yesterday.toISOString().split('T')[0];
    
    if (state.lastPlayedDate !== yesterdayKey && state.lastPlayedDate !== todayKey) {
       if (state.lastPlayedDate < yesterdayKey) {
           setUserState(prev => ({ ...prev, streak: 0 }));
       }
    }
  };

  const getEffectiveStreak = () => {
      // Simplificado para usar o streak atual, já que a lógica de "recuperação" complexa
      // pode conflitar com o backend que é a fonte da verdade final.
      return userState.streak;
  };

  const difficultyParams = getDifficultyParams(getEffectiveStreak(), dailyChallenge.id);

  // 2. Envio de Resultado Integrado
  const saveResult = async (partialResult: Omit<GameResult, 'percentile' | 'completedAt'>) => {
    const completedAt = new Date().toISOString();
    
    // Cálculo local provisório do percentil (fallback)
    const localPercentile = calculatePercentile(partialResult.score, dailyChallenge.id);

    const fullResult: GameResult = {
      ...partialResult,
      percentile: localPercentile,
      completedAt
    };

    // Atualização Otimista da UI
    setTodayResult(fullResult);
    
    // Atualiza estado local
    setUserState(prev => {
      const isFirstPlayToday = prev.lastPlayedDate !== todayKey;
      let newStreak = prev.streak;
      
      if (isFirstPlayToday) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayKey = yesterday.toISOString().split('T')[0];
        
        if (prev.lastPlayedDate === yesterdayKey) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
      }

      const newState = {
        ...prev,
        streak: newStreak,
        bestStreak: Math.max(prev.bestStreak, newStreak),
        lastPlayedDate: todayKey,
        history: {
          ...prev.history,
          [todayKey]: fullResult 
        }
      };
      return newState;
    });

    // Envio Assíncrono para o Backend
    try {
      await resultsService.submit({
        user_id: userId,
        challenge_id: dailyChallenge.id,
        score: partialResult.score,
        medal: partialResult.medal,
        difficulty: difficultyParams.level
      });
      console.log("Result submitted to backend successfully");
    } catch (error: any) {
      console.error("Failed to submit result:", error);
      
      if (error.status === 409) {
        // Já enviado hoje
        alert("Atenção: Você já tinha um resultado salvo para hoje no servidor.");
      } else {
        // Erro genérico / Offline
        // Em um app real, salvaríamos numa fila de 'pending_sync'.
        // Aqui, apenas notificamos.
        console.warn("Resultado salvo localmente, mas falhou ao enviar para o servidor.");
      }
    }
  };

  const unlockRetry = () => {
    setTodayResult(null); 
  };

  const recoverStreak = () => {
     setUserState(prev => ({...prev, streak: prev.bestStreak > 0 ? prev.bestStreak : 1 }));
  };
  
  const resetGame = () => {
      localStorage.clear();
      window.location.reload();
  };

  const debugSelectChallenge = (id: string) => {
    setOverrideChallengeId(id);
    setTodayResult(null); 
  };

  return (
    <GameContext.Provider value={{ 
      userState, 
      userId,
      dailyChallenge,
      difficultyParams,
      todayResult, 
      saveResult, 
      unlockRetry,
      recoverStreak,
      resetGame,
      debugSelectChallenge
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within GameProvider");
  return context;
};

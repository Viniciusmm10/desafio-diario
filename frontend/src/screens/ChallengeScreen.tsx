
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { GameEngine } from '../components/games/GameEngine';
import { Medal } from '../types';

export const ChallengeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { dailyChallenge, saveResult } = useGame();
  const [phase, setPhase] = useState<'INSTRUCTION' | 'COUNTDOWN' | 'GAME'>('INSTRUCTION');
  const [count, setCount] = useState(3);

  // Countdown Logic
  useEffect(() => {
    if (phase === 'COUNTDOWN') {
      const interval = setInterval(() => {
        setCount((prev) => {
          if (prev === 1) {
            clearInterval(interval);
            setPhase('GAME');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [phase]);

  const handleGameComplete = async (score: number, medal: Medal) => {
     // O percentil e data agora são calculados dentro do saveResult (contexto)
     // para garantir consistência ou vêm do backend.
     await saveResult({
         score,
         medal
     });
     navigate('/result');
  };

  return (
    <div className="fixed inset-0 bg-gray-900 overflow-hidden flex flex-col">
      
      {phase === 'INSTRUCTION' && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-300">
           <h2 className="text-white text-3xl font-black mb-6">{dailyChallenge.name}</h2>
           <p className="text-gray-300 text-xl mb-12">{dailyChallenge.instruction}</p>
           <button 
             onClick={() => setPhase('COUNTDOWN')}
             className="bg-white text-gray-900 px-12 py-4 rounded-full font-bold text-xl hover:bg-gray-100 transition active:scale-95"
           >
             Estou Pronto
           </button>
        </div>
      )}

      {phase === 'COUNTDOWN' && (
        <div className="flex-1 flex items-center justify-center bg-indigo-600">
           <span className="text-9xl font-black text-white animate-ping absolute">{count}</span>
        </div>
      )}

      {phase === 'GAME' && (
        <GameEngine onComplete={handleGameComplete} />
      )}

    </div>
  );
};

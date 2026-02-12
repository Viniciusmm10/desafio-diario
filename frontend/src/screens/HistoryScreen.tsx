
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { ArrowLeft, Star } from 'lucide-react';
import { getTodayDateKey } from '../utils/gameLogic';
import { Medal } from '../types';

export const HistoryScreen: React.FC = () => {
  const navigate = useNavigate();
  const { userState } = useGame();
  
  // Generate last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  });

  const getMedalColor = (m: Medal) => {
      switch(m) {
          case Medal.GOLD: return 'text-yellow-400';
          case Medal.SILVER: return 'text-gray-400';
          case Medal.BRONZE: return 'text-orange-400';
          default: return 'text-gray-200';
      }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="mr-4 text-gray-600">
            <ArrowLeft />
        </button>
        <h1 className="font-bold text-xl text-gray-800">Histórico</h1>
      </div>

      <div className="p-4 max-w-md mx-auto w-full space-y-3">
        {last7Days.map((dateString) => {
            const result = userState.history[dateString];
            const isToday = dateString === getTodayDateKey();
            const dateObj = new Date(dateString);
            
            return (
                <div key={dateString} className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">
                            {isToday ? 'Hoje' : dateObj.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' })}
                        </p>
                        {result ? (
                             <p className="font-bold text-gray-800">{result.score} pts</p>
                        ) : (
                            <p className="text-gray-300 font-medium italic">Não jogado</p>
                        )}
                    </div>
                    
                    <div className="w-10 h-10 flex items-center justify-center">
                        {result ? (
                            <Star className={`${getMedalColor(result.medal)} fill-current`} />
                        ) : (
                            <span className="text-gray-200 font-bold">—</span>
                        )}
                    </div>
                </div>
            );
        })}
      </div>
    </div>
  );
};

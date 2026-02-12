
import React, { useEffect, useState } from 'react';
import { X, PlayCircle, Star } from 'lucide-react';
import { AdType } from '../types';

interface AdModalProps {
  type: AdType;
  isOpen: boolean;
  onClose: (rewarded: boolean) => void;
}

export const AdModal: React.FC<AdModalProps> = ({ type, isOpen, onClose }) => {
  const [timer, setTimer] = useState(5);
  const [canClose, setCanClose] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimer(5);
      setCanClose(false);
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setCanClose(true);
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4">
      <div className="w-full max-w-sm bg-white rounded-xl overflow-hidden shadow-2xl relative flex flex-col items-center justify-center h-96">
        
        {/* Ad Header */}
        <div className="absolute top-2 right-2">
          {canClose ? (
            <button 
              onClick={() => onClose(true)}
              className="bg-gray-200 p-2 rounded-full hover:bg-gray-300 transition"
            >
              <X className="w-6 h-6 text-black" />
            </button>
          ) : (
            <div className="text-gray-500 text-sm font-bold bg-gray-100 px-3 py-1 rounded-full">
              {timer}s para pular
            </div>
          )}
        </div>

        <div className="bg-yellow-400 w-20 h-20 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <Star className="w-12 h-12 text-white" fill="white" />
        </div>
        
        <h2 className="text-2xl font-black text-gray-800 mb-2">
            {type === 'REWARDED' ? 'RECOMPENSA' : 'ANÚNCIO'}
        </h2>
        <p className="text-gray-500 text-center px-8">
          Este é um anúncio simulado. Na versão de produção, aqui carregaria o Google AdMob.
        </p>
        
        {canClose && type === 'REWARDED' && (
             <div className="mt-8 text-green-600 font-bold animate-pulse">
                Recompensa Liberada!
             </div>
        )}
        
        <div className="absolute bottom-0 w-full bg-gray-100 py-1 text-xs text-center text-gray-400">
            ADVERTISEMENT
        </div>
      </div>
    </div>
  );
};

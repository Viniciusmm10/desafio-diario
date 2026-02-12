
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Confetti from 'react-confetti';
import { useGame } from '../context/GameContext';
import { Share2, Home, Star } from 'lucide-react';
import { AdModal } from '../components/AdModal';
import { Medal } from '../types';
import { motion } from 'framer-motion';

export const ResultScreen: React.FC = () => {
  const navigate = useNavigate();
  const { todayResult, dailyChallenge } = useGame();
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
      // Trigger interstitial after 1.5 seconds if it's the first time seeing this result session
      // For simplicity in this demo, we show it every time result mounts if there is a result
      const timer = setTimeout(() => {
          setShowInterstitial(true);
      }, 1500);
      return () => clearTimeout(timer);
  }, []);

  if (!todayResult) {
      navigate('/'); 
      return null;
  }

  const handleShare = async () => {
    const text = `Hoje fui melhor que ${todayResult.percentile}% dos jogadores no Desafio do Dia 🔥\nConsegue bater?\n#DesafioDoDia`;
    if (navigator.share) {
        try {
            await navigator.share({ title: 'Desafio do Dia', text });
        } catch (err) { console.log("Share dismissed"); }
    } else {
        alert("Texto copiado: " + text); // Fallback
    }
  };

  const getMedalColor = (m: Medal) => {
      switch(m) {
          case Medal.GOLD: return 'text-yellow-400';
          case Medal.SILVER: return 'text-gray-300';
          case Medal.BRONZE: return 'text-orange-400';
          default: return 'text-gray-700';
      }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {todayResult.medal !== Medal.NONE && <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={200} />}
      
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.4, duration: 0.8 }}
        className="w-full max-w-sm bg-gray-800 rounded-3xl p-8 text-center shadow-2xl border border-gray-700 z-10"
      >
         <motion.h2 
           initial={{ y: -20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ delay: 0.2 }}
           className="text-gray-400 uppercase tracking-widest text-sm font-bold mb-6"
         >
           Resultado
         </motion.h2>
         
         <motion.div 
           initial={{ scale: 0, rotate: -180 }}
           animate={{ scale: 1, rotate: 0 }}
           transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
           className="mb-6 flex justify-center"
         >
            {todayResult.medal !== Medal.NONE ? (
                 <Star size={80} className={`${getMedalColor(todayResult.medal)} fill-current drop-shadow-lg`} />
            ) : (
                <span className="text-6xl">😢</span>
            )}
         </motion.div>

         <motion.div
           initial={{ scale: 0.5, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           transition={{ delay: 0.5, type: "spring" }}
         >
            <h1 className="text-5xl font-black text-white mb-2">{todayResult.score}</h1>
            <p className="text-gray-400 mb-8">{dailyChallenge.category === 'Reflexo' ? 'milisegundos' : 'pontos'}</p>
         </motion.div>

         <motion.div 
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ delay: 0.7 }}
           className="bg-gray-700 rounded-xl p-4 mb-8"
         >
             <p className="text-gray-300">
                 Você foi melhor que <span className="text-indigo-400 font-bold text-xl">{todayResult.percentile}%</span> dos jogadores hoje!
             </p>
         </motion.div>

         <div className="grid grid-cols-2 gap-4">
             <motion.button 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.9 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleShare} 
                className="bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center hover:bg-indigo-700"
             >
                 <Share2 size={18} className="mr-2" /> Share
             </motion.button>
             <motion.button 
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1.0 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/')} 
                className="bg-gray-700 text-white py-3 rounded-xl font-bold flex items-center justify-center hover:bg-gray-600"
             >
                 <Home size={18} className="mr-2" /> Home
             </motion.button>
         </div>
      </motion.div>

      <AdModal 
        type="INTERSTITIAL" 
        isOpen={showInterstitial} 
        onClose={() => setShowInterstitial(false)} 
      />
    </div>
  );
};

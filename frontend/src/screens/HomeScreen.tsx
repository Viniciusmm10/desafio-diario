
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSound } from '../context/SoundContext';
import { Flame, Trophy, Play, Lock, History, Volume2, VolumeX, Crown } from 'lucide-react';
import { AdModal } from '../components/AdModal';
import { AdType } from '../types';
import { motion } from 'framer-motion';
import { challenges } from '../utils/gameLogic';

export const HomeScreen: React.FC = () => {
  const navigate = useNavigate();
  const { userState, dailyChallenge, todayResult, unlockRetry, debugSelectChallenge } = useGame();
  const { isMuted, toggleMute, ensureAudioStarted } = useSound();
  const [showAd, setShowAd] = useState(false);

  // Global touch handler for the screen to unlock audio
  const handleInteraction = () => {
    ensureAudioStarted();
  };

  const handleStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    ensureAudioStarted(); // Ensure music plays when they start interacting
    if (todayResult) {
      // Must watch ad to retry
      setShowAd(true);
    } else {
      navigate('/challenge');
    }
  };

  const handleAdClose = (rewarded: boolean) => {
    setShowAd(false);
    if (rewarded) {
      unlockRetry();
      navigate('/challenge');
    }
  };

  const handleDebugSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    ensureAudioStarted();
    debugSelectChallenge(id);
    navigate('/challenge');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div 
      onClick={handleInteraction}
      className="min-h-screen bg-gray-50 flex flex-col items-center relative pb-32 cursor-pointer"
    >
      
      {/* Top Bar */}
      <div className="w-full max-w-md bg-white p-4 shadow-sm flex justify-between items-center z-10 sticky top-0">
        <h1 className="font-black text-xl text-gray-800 tracking-tight">Desafio do Dia</h1>
        <div className="flex items-center space-x-3">
          <button 
            onClick={(e) => { e.stopPropagation(); toggleMute(); }} 
            className="text-gray-400 hover:text-indigo-600 transition-colors p-1"
          >
             {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); navigate('/history'); }} 
            className="text-gray-400 hover:text-indigo-600 transition-colors p-1"
          >
            <History size={24} />
          </button>
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md flex-1 flex flex-col p-6 space-y-6"
      >
        
        {/* Streak Card */}
        <motion.div 
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 text-white shadow-lg flex items-center justify-between relative overflow-hidden"
        >
          <div className="z-10">
            <p className="text-orange-100 text-sm font-semibold uppercase tracking-wide">Streak Atual</p>
            <div className="flex items-baseline space-x-2">
              <span className="text-5xl font-black">{userState.streak}</span>
              <span className="text-lg">dias</span>
            </div>
          </div>
          <motion.div
            animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
             <Flame size={48} className="text-yellow-300 fill-yellow-300 z-10 relative" />
          </motion.div>
          
          {/* Background Pattern */}
          <div className="absolute -right-4 -bottom-4 opacity-20">
            <Flame size={120} className="text-white fill-white" />
          </div>
        </motion.div>

        {/* Stats and Ranking Row */}
        <motion.div variants={itemVariants} className="flex justify-between items-center space-x-4">
           <div className="text-gray-500 text-sm font-semibold px-2 flex items-center">
             <Trophy size={16} className="mr-1 text-yellow-500"/> Melhor: {userState.bestStreak}
           </div>
           
           <button 
             onClick={(e) => { e.stopPropagation(); navigate('/ranking'); }}
             className="flex-1 bg-white border border-gray-200 rounded-xl py-2 px-4 shadow-sm flex items-center justify-center text-indigo-600 font-bold text-sm hover:bg-indigo-50 transition"
           >
             <Crown size={16} className="mr-2" />
             Ver Rankings
           </button>
        </motion.div>

        {/* Today's Challenge Card */}
        <motion.div 
           variants={itemVariants}
           className="bg-white rounded-3xl shadow-xl p-6 flex flex-col items-center text-center flex-1 justify-center relative overflow-hidden border-2 border-indigo-50"
        >
           
           <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500"></div>
           
           <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold mb-4">
             {dailyChallenge.category.toUpperCase()}
           </span>
           
           <h2 className="text-3xl font-black text-gray-900 mb-2 leading-tight">
             {dailyChallenge.name}
           </h2>
           <p className="text-gray-500 mb-8 max-w-xs mx-auto">
             {dailyChallenge.description}
           </p>

           {todayResult ? (
             <motion.div 
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-green-50 rounded-xl p-4 w-full mb-6 border border-green-100"
             >
               <p className="text-green-700 font-bold mb-1">Desafio Completo!</p>
               <div className="text-2xl font-black text-gray-800">
                 {todayResult.score} <span className="text-sm font-normal text-gray-500">pts</span>
               </div>
             </motion.div>
           ) : (
             <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
                <span className="text-4xl">🎯</span>
             </div>
           )}

           <motion.button 
             whileHover={{ scale: 1.05 }}
             whileTap={{ scale: 0.95 }}
             onClick={handleStart}
             className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center
               ${todayResult ? 'bg-gray-800 text-white' : 'bg-indigo-600 text-white shadow-indigo-200'}
             `}
           >
             {todayResult ? (
               <>
                 <Play size={20} className="mr-2" /> Tentar Novamente <span className="ml-2 bg-gray-700 text-xs px-2 py-0.5 rounded text-yellow-400">AD</span>
               </>
             ) : (
               "COMEÇAR DESAFIO"
             )}
           </motion.button>
        </motion.div>

        {/* Developer / Testing Section */}
        <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center">Modo Teste: Escolher Desafio</h3>
            <div className="grid grid-cols-2 gap-2">
                {challenges.map(c => (
                    <button 
                        key={c.id}
                        onClick={(e) => handleDebugSelect(c.id, e)}
                        className="text-xs bg-gray-200 text-gray-600 py-2 rounded-lg hover:bg-indigo-100 hover:text-indigo-700 transition font-medium"
                    >
                        {c.name}
                    </button>
                ))}
            </div>
        </div>

      </motion.div>

      {/* Banner Ad Area */}
      <div className="fixed bottom-0 w-full max-w-md bg-gray-200 h-16 flex items-center justify-center text-gray-400 text-xs font-bold border-t border-gray-300 z-20">
        BANNER AD SPACE
      </div>

      <AdModal 
        type="REWARDED" 
        isOpen={showAd} 
        onClose={handleAdClose} 
      />
    </div>
  );
};

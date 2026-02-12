
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { ArrowLeft, Globe, MapPin, Users, Share2, Medal as MedalIcon, Crown, Flame, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { RankEntry } from '../types';
import { rankingService, RankingItemBackend } from '../services/ranking.service';

// Utilitário para mapear resposta do backend para o tipo do frontend
const mapBackendToFrontend = (item: RankingItemBackend, currentUserId: string): RankEntry => {
  // Cores consistentes baseadas no ID (pseudo-random)
  const COLORS = [
    "bg-red-500", "bg-blue-500", "bg-green-500", "bg-yellow-500", 
    "bg-purple-500", "bg-pink-500", "bg-indigo-500", "bg-orange-500"
  ];
  const colorIndex = item.user_id.charCodeAt(0) % COLORS.length;

  return {
    id: item.user_id,
    name: item.name,
    score: item.xp, // Backend retorna XP total
    rank: item.rank,
    streak: 0, // Backend não retorna streak na lista de ranking por enquanto, assumimos 0 ou escondemos
    isUser: item.user_id === currentUserId,
    avatarColor: COLORS[colorIndex],
    country: item.country
  };
};

const RankItemCard: React.FC<{ item: RankEntry; index: number }> = ({ item, index }) => {
  const isTop3 = item.rank <= 3;
  let medalColor = '';
  if (item.rank === 1) medalColor = 'text-yellow-400';
  else if (item.rank === 2) medalColor = 'text-gray-400';
  else if (item.rank === 3) medalColor = 'text-orange-400';

  return (
      <motion.div 
         initial={{ opacity: 0, x: -20 }}
         animate={{ opacity: 1, x: 0 }}
         transition={{ delay: index * 0.05 }}
         className={`flex items-center p-3 rounded-xl mb-2 relative overflow-hidden
             ${item.isUser ? 'bg-indigo-50 border-2 border-indigo-100' : 'bg-white border border-gray-100'}
         `}
      >
         {/* Rank Position */}
         <div className="w-10 flex-shrink-0 font-black text-lg text-gray-400 text-center">
             {isTop3 ? <MedalIcon className={`${medalColor} fill-current`} /> : item.rank}
         </div>

         {/* Avatar */}
         <div className={`w-10 h-10 rounded-full ${item.avatarColor} flex items-center justify-center text-white font-bold shadow-sm mr-3`}>
             {item.name.charAt(0)}
         </div>

         {/* Info */}
         <div className="flex-1">
             <p className={`font-bold ${item.isUser ? 'text-indigo-900' : 'text-gray-700'}`}>
                 {item.name}
             </p>
             <div className="flex items-center text-xs text-gray-400">
                 <span className="mr-2 font-mono">{item.score.toLocaleString()} XP</span>
             </div>
         </div>
      </motion.div>
  );
};

export const RankingScreen: React.FC = () => {
  const navigate = useNavigate();
  const { userId } = useGame(); // Pegar ID real do contexto
  const [activeTab, setActiveTab] = useState<'GLOBAL' | 'LOCAL' | 'FRIENDS'>('GLOBAL');
  const [listData, setListData] = useState<RankEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchRanking = async () => {
      setLoading(true);
      setError(null);
      try {
        let response;
        
        if (activeTab === 'GLOBAL') {
          response = await rankingService.getGlobal('daily');
        } else if (activeTab === 'LOCAL') {
          response = await rankingService.getLocal('daily', 'BR');
        } else {
          // Exemplo: Buscar amigos fictícios ou vazios se não tiver IDs salvos
          // Num app real, esses IDs viriam de uma lista de amigos salva
          response = await rankingService.getFriends([]); 
        }

        if (isMounted) {
          const mappedList = response.leaderboard.map(item => mapBackendToFrontend(item, userId));
          setListData(mappedList);
        }
      } catch (err: any) {
        console.error("Ranking fetch error", err);
        if (isMounted) {
          setError(err.message || "Erro ao carregar ranking");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchRanking();

    return () => { isMounted = false; };
  }, [activeTab, userId]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-24">
      {/* Header */}
      <div className="bg-indigo-600 text-white p-6 pb-12 sticky top-0 z-10 shadow-lg">
         <div className="flex items-center justify-between mb-6 max-w-md mx-auto">
             <button onClick={() => navigate(-1)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
                 <ArrowLeft />
             </button>
             <h1 className="text-xl font-black uppercase tracking-wider">Rankings (Beta)</h1>
             <div className="w-10" />
         </div>
         
         <div className="max-w-md mx-auto text-center mb-2">
             <p className="opacity-80 text-sm font-medium">
                 {activeTab === 'GLOBAL' ? 'Melhores do Mundo hoje' : 
                  activeTab === 'LOCAL' ? 'Melhores do Brasil hoje' : 
                  'Ranking de Amigos'}
             </p>
         </div>
      </div>

      {/* Tabs */}
      <div className="max-w-md mx-auto w-full -mt-6 px-4 z-20 mb-4">
          <div className="bg-white rounded-xl shadow-md p-1 flex">
              {(['GLOBAL', 'LOCAL', 'FRIENDS'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 rounded-lg text-sm font-bold flex items-center justify-center transition-all duration-200
                        ${activeTab === tab ? 'bg-indigo-100 text-indigo-700 shadow-sm' : 'text-gray-400 hover:bg-gray-50'}
                    `}
                  >
                      {tab === 'GLOBAL' && <Globe size={16} className="mr-2" />}
                      {tab === 'LOCAL' && <MapPin size={16} className="mr-2" />}
                      {tab === 'FRIENDS' && <Users size={16} className="mr-2" />}
                      {tab === 'GLOBAL' ? 'Mundo' : tab === 'LOCAL' ? 'Brasil' : 'Amigos'}
                  </button>
              ))}
          </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 max-w-md mx-auto w-full overflow-y-auto">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 opacity-50">
                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
                 <p>Carregando ranking...</p>
             </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-red-500">
                <AlertCircle size={40} className="mb-2" />
                <p className="text-center font-bold">{error}</p>
                <button onClick={() => window.location.reload()} className="mt-4 text-indigo-600 underline text-sm">Tentar novamente</button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
                {listData.length > 0 ? (
                    <motion.div 
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        {listData.map((item, idx) => (
                            <RankItemCard key={item.id} item={item} index={idx} />
                        ))}
                        <div className="h-20"></div>
                    </motion.div>
                ) : (
                    /* Empty State */
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-12 text-center"
                    >
                        <div className="bg-gray-100 p-6 rounded-full mb-6">
                            <Users size={48} className="text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Ninguém por aqui ainda</h3>
                        <p className="text-gray-500 mb-8 max-w-xs">
                            Seja o primeiro a jogar hoje para aparecer no ranking!
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
          )}
      </div>
    </div>
  );
};

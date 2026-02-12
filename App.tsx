
import React, { useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import { SoundProvider } from './context/SoundContext';
import { SplashScreen } from './screens/SplashScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ChallengeScreen } from './screens/ChallengeScreen';
import { ResultScreen } from './screens/ResultScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { RankingScreen } from './screens/RankingScreen';

const AppContent: React.FC = () => {
  const [loading, setLoading] = useState(true);

  if (loading) {
    return <SplashScreen onFinish={() => setLoading(false)} />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomeScreen />} />
      <Route path="/challenge" element={<ChallengeScreen />} />
      <Route path="/result" element={<ResultScreen />} />
      <Route path="/history" element={<HistoryScreen />} />
      <Route path="/ranking" element={<RankingScreen />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <SoundProvider>
      <GameProvider>
        <HashRouter>
          <div className="mx-auto max-w-md bg-white min-h-screen shadow-2xl overflow-hidden">
             <AppContent />
          </div>
        </HashRouter>
      </GameProvider>
    </SoundProvider>
  );
};

export default App;

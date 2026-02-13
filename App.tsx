import React, { useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import { SoundProvider } from './context/SoundContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SplashScreen } from './screens/SplashScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ChallengeScreen } from './screens/ChallengeScreen';
import { ResultScreen } from './screens/ResultScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { RankingScreen } from './screens/RankingScreen';
import { LoginScreen } from './screens/LoginScreen';
import { UserProfileBadge } from './components/UserProfileBadge';
import { Loader2 } from 'lucide-react';

const ProtectedApp: React.FC = () => {
  const { user, loading } = useAuth();
  const [appLoading, setAppLoading] = useState(true);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  if (appLoading) {
    return <SplashScreen onFinish={() => setAppLoading(false)} />;
  }

  return (
    <div className="relative min-h-screen flex flex-col">
       <div className="absolute top-4 right-4 z-50">
          <UserProfileBadge />
       </div>

       <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/challenge" element={<ChallengeScreen />} />
        <Route path="/result" element={<ResultScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="/ranking" element={<RankingScreen />} />
      </Routes>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <SoundProvider>
      <AuthProvider>
        <GameProvider>
          <HashRouter>
            <div className="mx-auto max-w-md bg-white min-h-screen shadow-2xl overflow-hidden relative">
               <ProtectedApp />
            </div>
          </HashRouter>
        </GameProvider>
      </AuthProvider>
    </SoundProvider>
  );
};

export default App;

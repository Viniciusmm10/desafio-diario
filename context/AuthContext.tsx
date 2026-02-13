import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  GoogleAuthProvider,
  getRedirectResult,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { auth } from '../config/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    // Log de configuração para debug (sem expor chave inteira)
    console.log("Firebase Config Check:", {
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      apiKeyPresent: !!import.meta.env.VITE_FIREBASE_API_KEY
    });

    const initAuth = async () => {
      try {
        // 1. Configurar persistência PRIMEIRO
        await setPersistence(auth, browserLocalPersistence);
        
        // 2. Processar Redirect (pode atualizar o user internamente no Firebase)
        const redirectResult = await getRedirectResult(auth);
        if (redirectResult?.user) {
          console.log("Auth: Redirect success", redirectResult.user.email);
        } else {
          console.log("Auth: No redirect result found");
        }

      } catch (err: any) {
        console.error("Auth: Initialization error", err);
        setError(`Falha na inicialização: ${err.message}`);
      } finally {
        // 3. Registrar Listener APÓS o processamento inicial
        unsubscribe = onAuthStateChanged(auth, (currentUser) => {
          console.log("Auth State Changed:", currentUser ? `Logged in as ${currentUser.email}` : "Logged out");
          setUser(currentUser);
          
          // Debug de Storage
          if (!currentUser) {
            console.log("Auth: Debug - Checking localStorage keys...");
            for (let i = 0; i < localStorage.length; i++) {
              const key = localStorage.key(i);
              if (key?.includes('firebase')) {
                 console.log(`Found firebase key: ${key}`);
              }
            }
          }
          
          // Só libera o loading quando tivermos certeza do estado
          setLoading(false);
        }, (err) => {
          console.error("Auth State Error:", err);
          setError(`Erro de autenticação: ${err.message}`);
          setLoading(false);
        });
      }
    };

    initAuth();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const loginWithGoogle = async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      // Usando Popup para diagnóstico de ambiente (Redirect falhando em localhost)
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Auth: Login trigger error", err);
      setError(`Erro no login (Popup): ${err.message}`);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error("Auth: Logout error", err);
      setError("Erro ao sair.");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

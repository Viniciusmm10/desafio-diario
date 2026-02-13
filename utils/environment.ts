
export const getApiBaseUrl = () => {
  // Prioriza a variável de ambiente definida no .env (local ou production)
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // Fallback de segurança usando o Project ID se disponível
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'desafio-diario-32a59';
  
  if (import.meta.env.DEV) {
    return `http://127.0.0.1:5001/${projectId}/us-central1/api`;
  }

  return `https://us-central1-${projectId}.cloudfunctions.net/api`;
};

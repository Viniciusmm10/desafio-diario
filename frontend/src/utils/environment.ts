
export const ENV = {
  // Ajuste o ID do projeto aqui se necessário
  PROJECT_ID: "desafio-do-dia-api", 
  
  // URLs
  get DEV_API_BASE_URL() { return `http://127.0.0.1:5001/${this.PROJECT_ID}/us-central1/api`; },
  get PROD_API_BASE_URL() { return `https://us-central1-${this.PROJECT_ID}.cloudfunctions.net/api`; },
  
  // Detecção simples de ambiente
  get IS_DEV() {
    return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  }
};

export const getApiBaseUrl = () => {
  return ENV.IS_DEV ? ENV.DEV_API_BASE_URL : ENV.PROD_API_BASE_URL;
};


import * as express from 'express';
import * as cors from 'cors';
import { handleCors } from './middlewares/cors';
import { rateLimiter } from './middlewares/rateLimit';

// Importação das Rotas
import userRoutes from './routes/users.routes';
import resultRoutes from './routes/results.routes';
import rankingRoutes from './routes/ranking.routes';

const app = express();

// 1. Segurança e Middlewares Globais
app.use(handleCors); // Configuração manual de CORS para mobile
app.use(express.json()); // Parser de JSON
app.use(rateLimiter); // Rate limit básico por IP

// 2. Definição das Rotas
app.use('/users', userRoutes);
app.use('/results', resultRoutes);
app.use('/ranking', rankingRoutes);

// 3. Rota de Health Check
app.get('/status', (req: any, res: any) => {
  res.status(200).json({ status: 'online', version: '1.0.0' });
});

// 4. Handler de Erros Global
app.use((err: any, req: any, res: any, next: any) => {
  console.error('API Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'Ocorreu um erro inesperado.'
  });
});

export default app;

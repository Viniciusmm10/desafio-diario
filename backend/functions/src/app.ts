
import express from 'express';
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
app.get("/ping", (req, res) => {
  res.status(200).json({ status: "API OK" });
});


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
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error"
  });
});

export default app;

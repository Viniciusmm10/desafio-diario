"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = require("./middlewares/cors");
const rateLimit_1 = require("./middlewares/rateLimit");
// Importação das Rotas
const users_routes_1 = __importDefault(require("./routes/users.routes"));
const results_routes_1 = __importDefault(require("./routes/results.routes"));
const ranking_routes_1 = __importDefault(require("./routes/ranking.routes"));
const app = (0, express_1.default)();
// 1. Segurança e Middlewares Globais
app.use(cors_1.handleCors); // Configuração manual de CORS para mobile
app.use(express_1.default.json()); // Parser de JSON
app.use(rateLimit_1.rateLimiter); // Rate limit básico por IP
app.get("/ping", (req, res) => {
    res.status(200).json({ status: "API OK" });
});
// 2. Definição das Rotas
app.use('/users', users_routes_1.default);
app.use('/results', results_routes_1.default);
app.use('/ranking', ranking_routes_1.default);
// 3. Rota de Health Check
app.get('/status', (req, res) => {
    res.status(200).json({ status: 'online', version: '1.0.0' });
});
// 4. Handler de Erros Global
app.use((err, req, res, next) => {
    const status = err.status || 500;
    res.status(status).json({
        error: err.message || "Internal Server Error"
    });
});
exports.default = app;

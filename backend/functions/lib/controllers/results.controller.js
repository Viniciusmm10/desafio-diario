"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.submit = void 0;
const resultService = __importStar(require("../services/results.service"));
const result_model_1 = require("../models/result.model");
const submit = async (req, res) => {
    try {
        const { challenge_id, score, medal, difficulty } = req.body;
        const user_id = req.user?.uid;
        if (!user_id) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const numericScore = Number(score);
        if (!Number.isInteger(numericScore)) {
            res.status(400).json({ error: "Score must be an integer" });
            return;
        }
        if (numericScore < 0 || numericScore > 10000) {
            res.status(400).json({ error: "Score out of allowed range" });
            return;
        }
        const medalValue = String(medal).toUpperCase();
        const difficultyValue = String(difficulty).toUpperCase();
        const validMedals = [result_model_1.Medal.GOLD, result_model_1.Medal.SILVER, result_model_1.Medal.BRONZE];
        const validDifficulties = ["EASY", "MEDIUM", "HARD", "NORMAL", "EXPERT"];
        if (!validMedals.includes(medalValue)) {
            res.status(400).json({ error: "Invalid medal value" });
            return;
        }
        let normalizedDifficulty = difficultyValue;
        if (difficultyValue === "MEDIUM") {
            normalizedDifficulty = "NORMAL";
        }
        if (!validDifficulties.includes(normalizedDifficulty)) {
            res.status(400).json({ error: "Invalid difficulty value" });
            return;
        }
        const result = await resultService.submitDailyResult({
            user_id,
            challenge_id,
            score: numericScore,
            medal: medalValue,
            difficulty: normalizedDifficulty
        });
        res.status(201).json(result);
    }
    catch (error) {
        if (error.message === 'ALREADY_SUBMITTED_TODAY') {
            res.status(409).json({ error: 'Você já enviou o resultado de hoje.' });
            return;
        }
        if (error.message === 'USER_NOT_FOUND') {
            res.status(404).json({ error: 'Usuário não encontrado.' });
            return;
        }
        console.error('Submit Error:', error);
        res.status(500).json({ error: 'Erro ao salvar resultado.' });
    }
};
exports.submit = submit;


import * as express from 'express';
import * as resultService from '../services/results.service';
import { Medal } from '../models/result.model';

export const submit = async (req: any, res: any) => {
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

    const validMedals = [Medal.GOLD, Medal.SILVER, Medal.BRONZE] as const;
    const validDifficulties = ["EASY", "MEDIUM", "HARD", "NORMAL", "EXPERT"] as const;

    if (!validMedals.includes(medalValue as (typeof validMedals)[number])) {
      res.status(400).json({ error: "Invalid medal value" });
      return;
    }

    let normalizedDifficulty = difficultyValue;
    if (difficultyValue === "MEDIUM") {
      normalizedDifficulty = "NORMAL";
    }

    if (!validDifficulties.includes(normalizedDifficulty as (typeof validDifficulties)[number])) {
      res.status(400).json({ error: "Invalid difficulty value" });
      return;
    }

    const result = await resultService.submitDailyResult({
      user_id,
      challenge_id,
      score: numericScore,
      medal: medalValue as Medal,
      difficulty: normalizedDifficulty as "EASY" | "NORMAL" | "HARD" | "EXPERT"
    });

    res.status(201).json(result);

  } catch (error: any) {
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

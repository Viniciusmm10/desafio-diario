
import * as express from 'express';
import * as resultService from '../services/results.service';

export const submit = async (req: any, res: any) => {
  try {
    const { user_id, challenge_id, score, medal, difficulty } = req.body;

    const result = await resultService.submitDailyResult({
      user_id,
      challenge_id,
      score: Number(score),
      medal,
      difficulty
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

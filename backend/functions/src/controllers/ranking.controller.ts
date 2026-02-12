
import * as express from 'express';
import * as rankingService from '../services/ranking.service';

export const getRanking = async (req: any, res: any) => {
  try {
    const { type, period } = req.query; // type: 'global' | 'local' | 'friends'
    const { user_id, country_code } = req.query; // Para personalização

    let data;

    // Lógica simples de roteamento de serviço
    if (type === 'friends') {
      // Para amigos, esperamos uma lista de IDs no body (POST seria melhor, mas query param complexo em GET é ruim)
      // Workaround: Passar lista comma-separated string
      const friendsString = req.query.friends as string;
      const friendIds = friendsString ? friendsString.split(',') : [];
      
      // Adiciona o próprio user à lista
      if (user_id) friendIds.push(user_id as string);
      
      data = await rankingService.getFriendsRanking(friendIds);
    
    } else if (period === 'daily') {
      // Ranking Diário (usa tabela de resultados)
      const countryFilter = type === 'local' ? (country_code as string || 'BR') : undefined;
      data = await rankingService.getDailyRanking(50, countryFilter);
      
    } else {
      // Ranking Geral (usa tabela de usuários - XP total)
      const countryFilter = type === 'local' ? (country_code as string || 'BR') : undefined;
      data = await rankingService.getGeneralRanking(50, countryFilter);
    }

    res.json(data);

  } catch (error) {
    console.error('Ranking Error:', error);
    res.status(500).json({ error: 'Failed to fetch ranking' });
  }
};

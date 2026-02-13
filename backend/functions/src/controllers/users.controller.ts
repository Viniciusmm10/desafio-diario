
import * as express from 'express';
import * as userService from '../services/users.service';

export const register = async (req: any, res: any) => {
  try {
    const { user_id: bodyUserId, display_name, country } = req.body;
    const user_id = req.user?.uid;
    
    if (!user_id) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (bodyUserId && bodyUserId !== user_id) {
      res.status(400).json({ error: 'user_id mismatch' });
      return;
    }

    if (!user_id || user_id.length < 10) {
      res.status(400).json({ error: 'Invalid user_id' });
      return;
    }

    const user = await userService.getOrCreateUser({ user_id, display_name, country });
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to register user' });
  }
};

export const getProfile = async (req: any, res: any) => {
  try {
    const { user_id } = req.params;
    const user = await userService.getUserById(user_id);
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Internal Error' });
  }
};

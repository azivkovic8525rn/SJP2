import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../db.js';

export const SECRET = 'pixel-art-secret';

export interface TokenUser {
  user_id: string,
  username: string
}

export const getTokenUser = async (token: string) => {
  try {
    const data = jwt.verify(token, SECRET) as TokenUser;
    const user = await User.findByPk(data.user_id);
    return user ? data : null;
  } catch {
    return null;
  }
};

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  const user = await getTokenUser(token || '');

  if (!user) {
    res.status(401).json({ failed: true, code: 'NOT_AUTHENTICATED' });
    return;
  }

  res.locals.user = user;
  next();
};

export const rejectAuth = (req: Request, res: Response, next: NextFunction) => {
  if (req.headers.authorization) {
    res.status(403).json({ failed: true, code: 'LOGGED_IN' });
    return;
  }

  next();
};

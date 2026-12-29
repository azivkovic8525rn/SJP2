import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../db.js';
import { userSchema } from '../schemas.js';
import { SECRET, rejectAuth } from '../middleware/auth.js';

const router = Router();

router.post('/login', rejectAuth, async (req, res, next) => {
  try {
    const result = userSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({ failed: true, code: 'INVALID_DATA', extra: result.error.issues });
      return;
    }

    const { username, password } = result.data;
    const user = await User.findOne({ where: { username } });

    if (!user || user.password !== password) {
      res.status(401).json({ failed: true, code: 'INCORRECT_CREDENTIALS' });
      return;
    }

    const token = jwt.sign({ user_id: user.user_id, username: user.username }, SECRET, { expiresIn: '7d' });

    res.status(200).json({ failed: false, token, user_id: user.user_id, username: user.username });
  } catch (error) {
    next(error);
  }
});

router.post('/register', rejectAuth, async (req, res, next) => {
  try {
    const result = userSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({ failed: true, code: 'INVALID_DATA', extra: result.error.issues });
      return;
    }

    const { username, password } = result.data;
    const existing = await User.findOne({ where: { username } });

    if (existing) {
      res.status(409).json({ failed: true, code: 'DUPLICATE_USERNAME' });
      return;
    }

    const user = await User.create({ username, password });

    res.status(201).json({ failed: false, user_id: user.user_id });
  } catch (error) {
    next(error);
  }
});

export default router;

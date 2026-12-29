import { Router } from 'express';
import { User, Picture } from '../db.js';
import { pictureSchema, pictureUpdateSchema, pictureDataSchema, pictureListSchema } from '../schemas.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const author = { model: User, as: 'author', attributes: ['user_id', 'username'] };

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const result = pictureSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({ failed: true, code: 'INVALID_DATA', extra: result.error.issues });
      return;
    }

    const { name, picture_data } = result.data;

    if (!pictureDataSchema.safeParse(picture_data).success) {
      res.status(400).json({ failed: true, code: 'BAD_PICTURE_DATA' });
      return;
    }

    const picture = await Picture.create({ name, picture_data, user_id: res.locals.user.user_id });

    res.status(201).json({ failed: false, picture_id: picture.picture_id });
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const result = pictureListSchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({ failed: true, code: 'INVALID_DATA', extra: result.error.issues });
      return;
    }

    const { limit, page, author: authorId, older_first } = result.data;

    const { rows, count } = await Picture.findAndCountAll({
      where: authorId ? { user_id: authorId } : {},
      attributes: { exclude: ['user_id'] },
      include: author,
      order: [['created_at', older_first === 'true' ? 'ASC' : 'DESC']],
      limit,
      offset: (page - 1) * limit
    });

    res.status(200).json({ pictures: rows, total: count });
  } catch (error) {
    next(error);
  }
});

router.get('/:pictureId', async (req, res, next) => {
  try {
    const picture = await Picture.findByPk(String(req.params.pictureId), {
      attributes: { exclude: ['user_id'] },
      include: author
    });

    if (!picture) {
      res.status(404).json({ failed: true, code: 'NO_SUCH_ENTITY' });
      return;
    }

    res.status(200).json({ failed: false, picture });
  } catch (error) {
    next(error);
  }
});

router.patch('/:pictureId', requireAuth, async (req, res, next) => {
  try {
    const picture = await Picture.findByPk(String(req.params.pictureId));

    if (!picture) {
      res.status(404).json({ failed: true, code: 'NO_SUCH_ENTITY' });
      return;
    }

    if (picture.user_id !== res.locals.user.user_id) {
      res.status(403).json({ failed: true, code: 'NOT_YOURS' });
      return;
    }

    const result = pictureUpdateSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({ failed: true, code: 'INVALID_DATA', extra: result.error.issues });
      return;
    }

    const { picture_data } = result.data;

    if (picture_data && !pictureDataSchema.safeParse(picture_data).success) {
      res.status(400).json({ failed: true, code: 'BAD_PICTURE_DATA' });
      return;
    }

    await picture.update(result.data);

    res.status(200).json({ failed: false });
  } catch (error) {
    next(error);
  }
});

router.delete('/:pictureId', requireAuth, async (req, res, next) => {
  try {
    const picture = await Picture.findByPk(String(req.params.pictureId));

    if (!picture) {
      res.status(404).json({ failed: true, code: 'NO_SUCH_ENTITY' });
      return;
    }

    if (picture.user_id !== res.locals.user.user_id) {
      res.status(403).json({ failed: true, code: 'NOT_YOURS' });
      return;
    }

    await picture.destroy();
    req.app.get('io').to(picture.picture_id).emit('picture:deleted');

    res.status(200).json({ failed: false });
  } catch (error) {
    next(error);
  }
});

export default router;

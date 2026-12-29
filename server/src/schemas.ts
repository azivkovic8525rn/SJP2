import { z } from 'zod';

export const userSchema = z.object({
  username: z.string().min(2).max(32),
  password: z.string().min(8).max(128)
});

export const pictureSchema = z.object({
  name: z.string().min(1).max(40),
  picture_data: z.array(z.array(z.string()))
});

export const pictureUpdateSchema = pictureSchema.partial();

export const colorSchema = z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);

export const pictureDataSchema = z.array(z.array(colorSchema))
  .min(1)
  .max(24)
  .refine((data) => data.every( column => column.length === data.length ));

export const pictureListSchema = z.object({
  limit: z.coerce.number().int().min(1).max(25).default(10),
  page: z.coerce.number().int().min(1).default(1),
  author: z.string().optional(),
  older_first: z.string().optional()
});

export const sizeSchema = z.number().int().min(1).max(24);

export const cursorSchema = z.object({
  x: z.number().int().min(0).max(23),
  y: z.number().int().min(0).max(23)
});

export const pixelSchema = cursorSchema.extend({
  color: colorSchema
});

import { Server } from 'socket.io';
import { z } from 'zod';
import { Picture } from './db.js';
import { sizeSchema, cursorSchema, pixelSchema } from './schemas.js';
import { TokenUser, getTokenUser } from './middleware/auth.js';

interface Cursor {
  user_id: string,
  username: string,
  x: number,
  y: number,
  socket_id: string
}

interface Drawing {
  pixels: string[][],
  size: number,
  cursors: Cursor[]
}

const drawings = new Map<string, Drawing>();

const createDrawing = (picture_data: string[][]) => {
  const pixels: string[][] = [];

  for (let x = 0; x < 24; x++) {
    const column: string[] = [];
    for (let y = 0; y < 24; y++) {
      column.push(picture_data[x]?.[y] || '#ffffff');
    }
    pixels.push(column);
  }

  return { pixels, size: picture_data.length, cursors: [] } as Drawing;
};

export const bindSocketEvents = (io: Server) => {
  io.use(async (socket, next) => {
    const user = await getTokenUser(socket.handshake.auth.token);

    if (!user) {
      next(new Error('NOT_AUTHENTICATED'));
      return;
    }

    socket.data.user = user;
    next();
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as TokenUser;
    let pictureId = '';

    const removeCursor = () => {
      const drawing = drawings.get(pictureId);
      const cursor = drawing?.cursors.find( item => item.socket_id === socket.id );

      if (drawing && cursor) {
        drawing.cursors = drawing.cursors.filter( item => item !== cursor );
        socket.to(pictureId).except(user.user_id).emit('cursor:left', user.user_id);
      }
    };

    socket.on('picture:join', async (id: string, cb: Function) => {
      if (pictureId || !z.string().safeParse(id).success || typeof cb !== 'function') {
        return;
      }

      try {
        const picture = await Picture.findByPk(id);

        if (!picture) {
          cb({ failed: true, code: 'NO_SUCH_ENTITY' });
          return;
        }

        if (!socket.connected) {
          return;
        }

        const drawing = drawings.get(id) || createDrawing(picture.picture_data);
        drawings.set(id, drawing);

        pictureId = id;
        socket.join(pictureId);
        socket.join(user.user_id);

        cb({
          failed: false,
          pixels: drawing.pixels,
          size: drawing.size,
          cursors: drawing.cursors.filter( item => item.user_id !== user.user_id )
        });
      } catch (error) {
        console.log(error);
        cb({ failed: true, code: 'INTERNAL_ERROR' });
      }
    });

    socket.on('pixel:paint', (data: unknown) => {
      const drawing = drawings.get(pictureId);
      const result = pixelSchema.safeParse(data);

      if (drawing && result.success) {
        const { x, y, color } = result.data;
        drawing.pixels[x][y] = color;
        socket.to(pictureId).emit('pixel:painted', { x, y, color });
      }
    });

    socket.on('size:change', (data: unknown) => {
      const drawing = drawings.get(pictureId);
      const result = sizeSchema.safeParse(data);

      if (drawing && result.success) {
        drawing.size = result.data;
        socket.to(pictureId).emit('size:changed', drawing.size);
      }
    });

    socket.on('cursor:move', (data: unknown) => {
      const drawing = drawings.get(pictureId);
      const result = cursorSchema.safeParse(data);

      if (drawing && result.success) {
        const cursor = { user_id: user.user_id, username: user.username, ...result.data, socket_id: socket.id };
        drawing.cursors = drawing.cursors.filter( item => item.user_id !== user.user_id );
        drawing.cursors.push(cursor);
        socket.to(pictureId).except(user.user_id).emit('cursor:moved', cursor);
      }
    });

    socket.on('cursor:leave', removeCursor);

    socket.on('disconnect', () => {
      removeCursor();

      if (!io.sockets.adapter.rooms.has(pictureId)) {
        drawings.delete(pictureId);
      }
    });
  });
};

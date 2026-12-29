import express, { Request, Response, NextFunction } from 'express';
import * as http from 'http';
import { Server } from 'socket.io';
import history from 'connect-history-api-fallback';
import path from 'path';
import { sequelize } from './db.js';
import authRoutes from './routes/auth.js';
import pictureRoutes from './routes/pictures.js';
import { bindSocketEvents } from './socket.js';

const __dirname = path.resolve();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.set('io', io);

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/pictures', pictureRoutes);

app.use('/api', (error: Error, req: Request, res: Response, next: NextFunction) => {
  console.log(error);
  res.status(500).json({ failed: true, code: 'INTERNAL_ERROR' });
});

app.use(history());
app.use(express.static(path.join(__dirname, '/dist/dist')));

app.use((req, res, next) => {
  res.status(200).sendFile(path.join(__dirname+'/dist/dist/index.html'));
});

bindSocketEvents(io);

sequelize.sync().then(() => {
  server.listen(8080, '0.0.0.0', () => {
    console.log(server.address());
  });
});

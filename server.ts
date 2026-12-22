import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { WebSocketServer } from 'ws';
import {
  getAuctionListingCount,
  loadAuctionStore,
  registerAuctionRoutes,
} from './server/auctionService.ts';
import { registerStoryTtsRoutes } from './server/storyTtsService.ts';
import {
  broadcastPublicRoomList,
  broadcastRoom,
  getPublicRoomList,
  handleMessage,
  leaveRoom,
  rooms,
  send,
  sockets,
  tickRoom,
} from './server/coopEngine.ts';
import { TICK_MS } from './server/types.ts';
import type { SocketMeta } from './server/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function bootstrap(): Promise<void> {
  loadAuctionStore();

  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: rooms.size, auctionListings: getAuctionListingCount() });
  });

  registerAuctionRoutes(app);
  registerStoryTtsRoutes(app);

  app.get('/api/download-logo', (_req, res) => {
    const publicPath = path.resolve(__dirname, 'public', 'pixel-realms-logo.png');
    const distPath = path.resolve(__dirname, 'dist', 'pixel-realms-logo.png');
    const target = fs.existsSync(publicPath) ? publicPath : distPath;
    if (!fs.existsSync(target)) {
      res.status(404).json({ error: 'Logo file not found.' });
      return;
    }
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'attachment; filename="pixel-realms-logo.png"');
    res.sendFile(target);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get(/.*/, (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws',
    maxPayload: 16 * 1024,
  });

  wss.on('connection', (ws) => {
    const meta: SocketMeta = { ws, playerId: null, roomCode: null, alive: true };
    sockets.add(meta);

    ws.on('pong', () => {
      meta.alive = true;
    });

    ws.on('message', (data) => {
      try {
        handleMessage(meta, typeof data === 'string' ? data : data.toString('utf8'));
      } catch (err) {
        console.error('WebSocket message handling error:', err);
        send(meta.ws, { type: 'room:error', message: 'Invalid request payload.' });
      }
    });

    ws.on('close', () => {
      sockets.delete(meta);
      leaveRoom(meta, false);
    });

    send(ws, { type: 'room:list:update', rooms: getPublicRoomList() });
  });

  setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms.entries()) {
      const keep = tickRoom(room, now);
      if (!keep) {
        rooms.delete(code);
        broadcastPublicRoomList();
      } else if (room.dirty) {
        broadcastRoom(room);
      }
    }
  }, TICK_MS);

  setInterval(() => {
    for (const meta of sockets) {
      if (!meta.alive) {
        meta.ws.terminate();
        continue;
      }
      meta.alive = false;
      meta.ws.ping();
    }
  }, 30_000);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Pixel Realms server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'prod' : 'dev'})`);
  });
}

void bootstrap();

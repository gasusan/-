
const express = require('express');
const path = require('path');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const rooms = new Map();

// ページとゲーム素材
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/index.html', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/game.js', (req, res) => res.sendFile(path.join(__dirname, 'game.js')));
app.get('/style.css', (req, res) => res.sendFile(path.join(__dirname, 'style.css')));

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

// ルーム通信
wss.on('connection', ws => {
  ws.on('message', raw => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (msg.type === 'create' || msg.type === 'join') {
      const code = String(msg.room || '').trim().toUpperCase().slice(0, 8);

      if (!code) {
        return send(ws, { type: 'error', message: 'ルームコードが必要です' });
      }

      let room = rooms.get(code);

      if (msg.type === 'create') {
        if (room) {
          return send(ws, { type: 'error', message: 'そのルームコードは使用中です' });
        }
        room = { players: [] };
        rooms.set(code, room);
      } else if (!room) {
        return send(ws, { type: 'error', message: 'ルームが見つかりません' });
      }

      if (room.players.length >= 2) {
        return send(ws, { type: 'error', message: 'ルームは満員です' });
      }

      ws.roomCode = code;
      ws.playerId = room.players.length + 1;
      room.players.push(ws);

      send(ws, {
        type: 'joined',
        playerId: ws.playerId,
        room: code
      });

      room.players
        .filter(player => player !== ws)
        .forEach(player => send(player, { type: 'peer-joined' }));

      return;
    }

    if (msg.type === 'state' && ws.roomCode) {
      const room = rooms.get(ws.roomCode);
      if (!room) return;

      room.players
        .filter(player => player !== ws)
        .forEach(player => {
          send(player, { type: 'opponent', data: msg.data });
        });
    }
  });

  ws.on('close', () => {
    if (!ws.roomCode) return;

    const room = rooms.get(ws.roomCode);
    if (!room) return;

    room.players = room.players.filter(player => player !== ws);

    room.players.forEach(player => {
      send(player, { type: 'peer-left' });
    });

    if (room.players.length === 0) {
      rooms.delete(ws.roomCode);
    }
  });
});

const port = process.env.PORT || 3000;

server.listen(port, () => {
  console.log(`Volleyball prototype running on ${port}`);
});

const express = require('express');
const path = require('path');
const http = require('http');
const WebSocket = require('ws');
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
const rooms = new Map();
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
function send(ws, data) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); }
wss.on('connection', ws => {
  ws.on('message', raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.type === 'create' || msg.type === 'join') {
      const code = String(msg.room || '').toUpperCase().slice(0, 8);
      if (!code) return send(ws, { type: 'error', message: 'ルームコードが必要です' });
      let room = rooms.get(code);
      if (msg.type === 'create') {
        if (room) return send(ws, { type: 'error', message: 'そのルームコードは使用中です' });
        room = { players: [] }; rooms.set(code, room);
      } else if (!room) return send(ws, { type: 'error', message: 'ルームが見つかりません。作成者からコードを確認してください' });
      if (room.players.length >= 2) return send(ws, { type: 'error', message: 'ルームは満員です' });
      ws.roomCode = code; ws.playerId = room.players.length + 1; room.players.push(ws);
      send(ws, { type: 'joined', playerId: ws.playerId, room: code });
      room.players.filter(p => p !== ws).forEach(p => send(p, { type: 'peer-joined' }));
    } else if (msg.type === 'state' && ws.roomCode) {
      const room = rooms.get(ws.roomCode); if (!room) return;
      room.players.filter(p => p !== ws).forEach(p => send(p, { type: 'opponent', data: msg.data }));
    }
  });
  ws.on('close', () => {
    const code = ws.roomCode, room = rooms.get(code); if (!room) return;
    room.players = room.players.filter(p => p !== ws);
    room.players.forEach(p => send(p, { type: 'peer-left' }));
    if (!room.players.length) rooms.delete(code);
  });
});
const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`Volleyball prototype running on ${port}`));

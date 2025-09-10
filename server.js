const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log(`[INFO] User connected: ${socket.id}`);
  socket.emit('connection_success', { message: 'Connected to server' });

  socket.on('chat message', (msg) => {
    console.log('[INFO] Message received:', JSON.stringify(msg, null, 2));
    io.emit('chat message', msg);
  });

  socket.on('typing', (data) => {
    console.log('[INFO] Typing event:', JSON.stringify(data, null, 2));
    socket.broadcast.emit('typing', data);
  });

  socket.on('reaction', (data) => {
    console.log('[INFO] Reaction received:', JSON.stringify(data, null, 2));
    io.emit('reaction', data);
  });

  socket.on('disconnect', () => {
    console.log(`[INFO] User disconnected: ${socket.id}`);
  });

  socket.on('error', (err) => {
    console.error('[ERROR] Socket error:', err.message);
  });
});

app.use(express.static('build'));
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/build/index.html');
});

server.listen(3001, () => {
  console.log('[INFO] Socket.IO server listening on *:3001');
});

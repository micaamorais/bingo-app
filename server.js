const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let pool = [];
const maxNumber = 75;
let calledNumbers = [];   // ✅ declarar antes de usar
let hostSocketId = null;

resetPool();

function resetPool() {
  pool = Array.from({ length: maxNumber }, (_, i) => i + 1);
  shuffle(pool);
  calledNumbers = [];
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

io.on('connection', socket => {
  console.log('conectado', socket.id);

  // enviar estado inicial
  socket.emit('state', { calledNumbers, maxNumber });

  socket.on('join-as-host', () => {
    hostSocketId = socket.id;
    console.log('host conectado', hostSocketId);
    socket.emit('host-ack', { ok: true });
  });

  socket.on('draw-next', () => {
    if (socket.id !== hostSocketId) return;
    if (pool.length === 0) {
      io.emit('game-over', { message: 'Se acabaron los números' });
      return;
    }
    const n = pool.pop();
    calledNumbers.push(n);
    io.emit('number-called', n);
  });

  socket.on('reset-game', () => {
    if (socket.id !== hostSocketId) return;
    resetPool();
    io.emit('reset', { calledNumbers });
  });

  socket.on('bingo-claim', ({ player, marks }) => {
    // Podés validar aquí si realmente ganó
    io.emit('bingo-claimed', { player, marks, by: socket.id });
  });

  socket.on('disconnect', () => {
    console.log('desconectó', socket.id);
    if (socket.id === hostSocketId) hostSocketId = null;
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Servidor en puerto', PORT));

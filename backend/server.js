const express = require('express');
const app = express();
const server = require('http').createServer(app);
const io = require('socket.io')(server, {
  cors: {
    origin: '*',
  },
});

app.get('/', (req, res) => {
  res.send('Server is running');
});

let waitingUser = null;
let pairs = {};

io.on('connection', (socket) => {
  console.log('a user connected');

  // Handle user disconnection
  socket.on('disconnect', () => {
    console.log('user disconnected');
    if (waitingUser === socket.id) {
      waitingUser = null;
    }
    if (pairs[socket.id]) {
      const otherSocketId = pairs[socket.id];
      io.to(otherSocketId).emit('user-disconnected', socket.id);
      delete pairs[socket.id];
      delete pairs[otherSocketId];
    }
  });

  // Handle new user
  socket.on('new-user', () => {
    console.log('New user connected with socket ID:', socket.id);
    if (waitingUser === null) {
      waitingUser = socket.id;
      console.log('User waiting to be matched:', waitingUser);
    } else {
      const user1 = waitingUser;
      const user2 = socket.id;
      if (user1 !== user2) {
        pairs[user1] = user2;
        pairs[user2] = user1;
        io.to(user1).emit('matched', user2);
        io.to(user2).emit('matched', user1);
        console.log('Users matched:', user1, user2);
      } else {
        console.log('Same user tried to connect again:', user1);
        io.to(user1).emit('end-call');
      }
      waitingUser = null;
    }
  });

  // Handle signaling
  socket.on('signal', (data) => {
    io.to(data.userToSignal).emit('signal', {
      signal: data.signal,
      userToSignal: socket.id,
    });
  });

  // Handle end call
  socket.on('end-call', () => {
    if (pairs[socket.id]) {
      const otherSocketId = pairs[socket.id];
      io.to(otherSocketId).emit('end-call');
      delete pairs[socket.id];
      delete pairs[otherSocketId];
    }
  });
});

server.listen(3000, '0.0.0.0',() => {
  console.log('Server is running on http://localhost:3000');
});

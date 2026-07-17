import { Server } from 'socket.io';

const PORT = 3003;

const io = new Server(PORT, {
  cors: {
    origin: ['*'],
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

console.log(`[CricBoard Socket] Server running on port ${PORT}`);

// Room management for matches
const matchRooms = new Map<string, Set<string>>();

io.on('connection', (socket) => {
  console.log(`[CricBoard Socket] Client connected: ${socket.id}`);

  // Join a match room for live updates
  socket.on('join-match', (matchId: string) => {
    socket.join(`match:${matchId}`);
    if (!matchRooms.has(matchId)) {
      matchRooms.set(matchId, new Set());
    }
    matchRooms.get(matchId)!.add(socket.id);
    console.log(`[CricBoard Socket] ${socket.id} joined match:${matchId} (room size: ${matchRooms.get(matchId)!.size})`);
  });

  // Leave a match room
  socket.on('leave-match', (matchId: string) => {
    socket.leave(`match:${matchId}`);
    matchRooms.get(matchId)?.delete(socket.id);
    console.log(`[CricBoard Socket] ${socket.id} left match:${matchId}`);
  });

  // Broadcast ball event to all viewers of a match
  socket.on('ball-event', (data: { matchId: string; ball: object }) => {
    io.to(`match:${data.matchId}`).emit('ball-update', data.ball);
    console.log(`[CricBoard Socket] Ball event broadcast for match:${data.matchId}`);
  });

  // Broadcast score update
  socket.on('score-update', (data: { matchId: string; innings: object }) => {
    io.to(`match:${data.matchId}`).emit('score-changed', data.innings);
  });

  // Broadcast match status change
  socket.on('match-status', (data: { matchId: string; status: string }) => {
    io.to(`match:${data.matchId}`).emit('status-changed', data);
    io.emit('global-match-update', data); // Broadcast to all for live match list
  });

  // Commentary update
  socket.on('commentary', (data: { matchId: string; commentary: object }) => {
    io.to(`match:${data.matchId}`).emit('new-commentary', data.commentary);
  });

  // Join global room for all live match notifications
  socket.on('join-global', () => {
    socket.join('global');
    console.log(`[CricBoard Socket] ${socket.id} joined global room`);
  });

  // Typing indicator for live commentary
  socket.on('typing', (data: { matchId: string; userId: string }) => {
    socket.to(`match:${data.matchId}`).emit('user-typing', { userId: data.userId });
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`[CricBoard Socket] Client disconnected: ${socket.id}`);
    // Clean up room memberships
    for (const [matchId, members] of matchRooms.entries()) {
      members.delete(socket.id);
      if (members.size === 0) matchRooms.delete(matchId);
    }
  });
});

// Health check endpoint
io.on('connection', (socket) => {
  socket.on('ping', () => socket.emit('pong', { timestamp: new Date().toISOString() }));
});
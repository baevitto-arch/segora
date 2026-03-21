import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import path from 'path';
import routes from './routes';
import { errorHandler, notFound } from './middleware/error';
import { config } from './config';

dotenv.config();

const app = express();
const httpServer = createServer(app);

const allowedOrigins = [
  config.frontend.url,
  'http://localhost',
  'http://localhost:5173',
  'http://localhost:5174',
  'capacitor://localhost'
];

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  },
});

// Store user socket mappings
const userSockets = new Map<string, string[]>(); // userId -> socketIds

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Routes
app.use('/api', routes);

// Socket.io connection handling
io.on('connection', (socket: Socket) => {
  console.log('🔌 Socket connected:', socket.id);

  // Join user to their personal room
  socket.on('register_user', (userId: string) => {
    socket.join(`user:${userId}`);

    if (!userSockets.has(userId)) {
      userSockets.set(userId, []);
    }
    userSockets.get(userId)?.push(socket.id);

    console.log(`👤 User ${userId} registered with socket ${socket.id}`);
  });

  // Join chat room
  socket.on('join_room', (roomId: string) => {
    socket.join(roomId);
    console.log(`📍 User ${socket.id} joined room ${roomId}`);
  });

  // Leave chat room
  socket.on('leave_room', (roomId: string) => {
    socket.leave(roomId);
    console.log(`📍 User ${socket.id} left room ${roomId}`);
  });

  // Send message (real-time)
  socket.on('send_message', (data: { roomId: string; message: any }) => {
    io.to(data.roomId).emit('receive_message', data.message);
  });

  // Typing indicators
  socket.on('typing', (data: { roomId: string; userId: string }) => {
    socket.to(data.roomId).emit('user_typing', {
      roomId: data.roomId,
      userId: data.userId,
    });
  });

  socket.on('stop_typing', (data: { roomId: string; userId: string }) => {
    socket.to(data.roomId).emit('user_stop_typing', {
      roomId: data.roomId,
      userId: data.userId,
    });
  });

  // Send notification to specific user
  socket.on('send_notification', (data: { userId: string; notification: any }) => {
    io.to(`user:${data.userId}`).emit('receive_notification', data.notification);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('❌ Socket disconnected:', socket.id);

    // Remove from userSockets
    for (const [userId, sockets] of userSockets.entries()) {
      const index = sockets.indexOf(socket.id);
      if (index > -1) {
        sockets.splice(index, 1);
        if (sockets.length === 0) {
          userSockets.delete(userId);
        }
        break;
      }
    }
  });
});

// Export io for use in routes
export { io, userSockets };

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = config.port;

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log('\n🚀 Segora API Server');
  console.log(`📍 Port: ${PORT}`);
  console.log(`📍 Environment: ${config.env}`);
  console.log(`📍 Health: http://localhost:${PORT}/api/health\n`);
  console.log(`📍 Socket.io ready for real-time features\n`);
});

export default app;

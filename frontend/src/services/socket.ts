import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;

  connect(userId: string) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.userId = userId;
    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket?.id);
      // Register user
      if (this.userId) {
        this.socket?.emit('register_user', this.userId);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.userId = null;
    }
  }

  // Chat room methods
  joinRoom(roomId: string) {
    this.socket?.emit('join_room', roomId);
  }

  leaveRoom(roomId: string) {
    this.socket?.emit('leave_room', roomId);
  }

  sendMessage(roomId: string, message: any) {
    this.socket?.emit('send_message', { roomId, message });
  }

  // Typing indicators
  sendTyping(roomId: string, userId: string) {
    this.socket?.emit('typing', { roomId, userId });
  }

  sendStopTyping(roomId: string, userId: string) {
    this.socket?.emit('stop_typing', { roomId, userId });
  }

  // Notification methods
  sendNotification(userId: string, notification: any) {
    this.socket?.emit('send_notification', { userId, notification });
  }

  // Event listeners
  onReceiveMessage(callback: (message: any) => void) {
    this.socket?.on('receive_message', callback);
  }

  onReceiveNotification(callback: (notification: any) => void) {
    this.socket?.on('receive_notification', callback);
  }

  onUserTyping(callback: (data: { roomId: string; userId: string }) => void) {
    this.socket?.on('user_typing', callback);
  }

  onUserStopTyping(callback: (data: { roomId: string; userId: string }) => void) {
    this.socket?.on('user_stop_typing', callback);
  }

  // Remove listeners
  offReceiveMessage(callback: (message: any) => void) {
    this.socket?.off('receive_message', callback);
  }

  offReceiveNotification(callback: (notification: any) => void) {
    this.socket?.off('receive_notification', callback);
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }

  isConnected() {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
export default socketService;

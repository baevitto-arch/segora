import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate } from '../middleware/auth';
import { io } from '../index';

const router = Router();

// ============================================
// POST /api/chat/create
// Get or create chat room (with optional postId context)
// ============================================
router.post(
  '/create',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { participantId, postId } = req.body;

    if (!participantId) {
      return errorResponse(res, 'Participant ID required', 400);
    }

    // Check if chat already exists between both users for the same post
    const existingChat = await prisma.chatRoom.findFirst({
      where: {
        type: 'DIRECT',
        postId: postId || null,
        AND: [
          { participants: { some: { userId: authReq.user.id } } },
          { participants: { some: { userId: participantId } } },
        ],
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        },
        post: {
          select: {
            id: true, title: true, images: true, price: true, type: true,
            condition: true, status: true,
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        },
      },
    });

    if (existingChat) {
      return successResponse(res, existingChat);
    }

    // Create new chat room
    const chatRoom = await prisma.chatRoom.create({
      data: {
        type: 'DIRECT',
        postId: postId || null,
        participants: {
          create: [
            { userId: authReq.user.id },
            { userId: participantId },
          ],
        },
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        },
        post: {
          select: {
            id: true, title: true, images: true, price: true, type: true,
            condition: true, status: true,
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        },
      },
    });

    return successResponse(res, chatRoom, 'Chat room created', undefined, 201);
  })
);

// ============================================
// GET /api/chat/rooms
// Get user's chat rooms
// ============================================
router.get(
  '/rooms',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const rooms = await prisma.chatRoom.findMany({
      where: {
        isArchived: false,
        participants: {
          some: { userId: authReq.user.id },
        },
      },
      include: {
        participants: {
          include: {
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        post: {
          select: { id: true, title: true, images: true, type: true, status: true },
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    });

    return successResponse(res, rooms);
  })
);

// ============================================
// GET /api/chat/rooms/:roomId
// Get chat room by ID with full post context
// ============================================
router.get(
  '/rooms/:roomId',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { roomId } = req.params;

    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true, fullName: true, avatar: true,
                isVerified: true, verifiedBadge: true, rating: true,
              },
            },
          },
        },
        post: {
          select: {
            id: true, title: true, images: true, price: true, type: true,
            condition: true, status: true, isNegotiable: true,
            user: { select: { id: true, fullName: true, avatar: true } },
          },
        },
      },
    });

    if (!room) {
      return errorResponse(res, 'Chat room not found', 404);
    }

    const isParticipant = room.participants.some(
      (p) => p.userId === authReq.user!.id
    );

    if (!isParticipant) {
      return errorResponse(res, 'Access denied', 403);
    }

    return successResponse(res, room);
  })
);

// ============================================
// GET /api/chat/rooms/:roomId/messages
// Get messages in a room
// ============================================
router.get(
  '/rooms/:roomId/messages',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { roomId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const messages = await prisma.message.findMany({
      where: { roomId },
      include: {
        sender: {
          select: { id: true, fullName: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    return successResponse(res, messages.reverse());
  })
);

// ============================================
// GET /api/chat/rooms/:roomId/pinned
// Get pinned messages in a room
// ============================================
router.get(
  '/rooms/:roomId/pinned',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { roomId } = req.params;

    const pinnedMessages = await prisma.message.findMany({
      where: { roomId, isPinned: true, isDeleted: false },
      include: {
        sender: { select: { id: true, fullName: true, avatar: true } },
      },
      orderBy: { pinnedAt: 'desc' },
    });

    return successResponse(res, pinnedMessages);
  })
);

// ============================================
// POST /api/chat/rooms/:roomId/messages
// Send message (with optional replyToId)
// ============================================
router.post(
  '/rooms/:roomId/messages',
  authenticate,
  [
    body('content').trim().notEmpty(),
    body('type').optional().isIn(['TEXT', 'IMAGE', 'FILE']),
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, errors.array()[0].msg, 400);
    }

    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { roomId } = req.params;
    const { content, type = 'TEXT', mediaUrl, mediaType, replyToId } = req.body;

    // Check if user is participant
    const room = await prisma.chatRoom.findUnique({
      where: { id: roomId },
      include: { participants: true },
    });

    if (!room) {
      return errorResponse(res, 'Chat room not found', 404);
    }

    const isParticipant = room.participants.some(
      (p) => p.userId === authReq.user!.id
    );

    if (!isParticipant) {
      return errorResponse(res, 'Access denied', 403);
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        roomId,
        senderId: authReq.user.id,
        content,
        type,
        mediaUrl,
        mediaType,
        replyToId: replyToId || null,
        readBy: [authReq.user.id], // sender has read it
      },
      include: {
        sender: { select: { id: true, fullName: true, avatar: true } },
      },
    });

    // If replyTo, fetch the original message to include in socket payload
    let replyTo = null;
    if (replyToId) {
      replyTo = await prisma.message.findUnique({
        where: { id: replyToId },
        include: { sender: { select: { id: true, fullName: true } } },
      });
    }

    const messageWithReply = { ...message, replyTo };

    // Update room last message
    await prisma.chatRoom.update({
      where: { id: roomId },
      data: {
        lastMessage: type === 'TEXT' ? content : `📎 ${type === 'IMAGE' ? 'Foto' : 'File'}`,
        lastMessageAt: new Date(),
      },
    });

    // Emit via Socket.io
    io.to(roomId).emit('new_message', messageWithReply);

    // Create notification for other participants
    const otherParticipants = room.participants.filter(
      (p) => p.userId !== authReq.user?.id
    );

    const senderName = message.sender?.fullName || 'User';

    for (const participant of otherParticipants) {
      await prisma.notification.create({
        data: {
          userId: participant.userId,
          type: 'NEW_MESSAGE',
          title: 'Pesan baru',
          message: `${senderName}: ${content.substring(0, 50)}`,
          data: { roomId, messageId: message.id },
        },
      });
    }

    return successResponse(res, messageWithReply, 'Message sent', undefined, 201);
  })
);

// ============================================
// PATCH /api/chat/messages/:messageId/pin
// Toggle pin/unpin a message (max 3 pinned per room)
// ============================================
router.patch(
  '/messages/:messageId/pin',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { messageId } = req.params;

    const message = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      return errorResponse(res, 'Message not found', 404);
    }

    // Check participant
    const participant = await prisma.chatRoomParticipant.findFirst({
      where: { roomId: message.roomId, userId: authReq.user.id },
    });

    if (!participant) {
      return errorResponse(res, 'Access denied', 403);
    }

    if (message.isPinned) {
      // Unpin
      const updated = await prisma.message.update({
        where: { id: messageId },
        data: { isPinned: false, pinnedAt: null, pinnedBy: null },
        include: { sender: { select: { id: true, fullName: true, avatar: true } } },
      });
      io.to(message.roomId).emit('message_pinned', { message: updated, action: 'unpin' });
      return successResponse(res, updated, 'Message unpinned');
    } else {
      // Check max 3 pinned
      const pinnedCount = await prisma.message.count({
        where: { roomId: message.roomId, isPinned: true },
      });

      if (pinnedCount >= 3) {
        return errorResponse(res, 'Maksimal 3 pesan bisa di-pin per room', 400);
      }

      const updated = await prisma.message.update({
        where: { id: messageId },
        data: {
          isPinned: true,
          pinnedAt: new Date(),
          pinnedBy: authReq.user.id,
        },
        include: { sender: { select: { id: true, fullName: true, avatar: true } } },
      });
      io.to(message.roomId).emit('message_pinned', { message: updated, action: 'pin' });
      return successResponse(res, updated, 'Message pinned');
    }
  })
);

// ============================================
// POST /api/chat/rooms/:roomId/read
// Mark messages as read
// ============================================
router.post(
  '/rooms/:roomId/read',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { roomId } = req.params;

    await prisma.chatRoomParticipant.updateMany({
      where: { roomId, userId: authReq.user.id },
      data: { lastReadAt: new Date() },
    });

    // Emit read receipt to room
    io.to(roomId).emit('messages_read', { userId: authReq.user.id, roomId });

    return successResponse(res, null, 'Messages marked as read');
  })
);

// ============================================
// DELETE /api/chat/messages/:messageId
// Soft delete message (only own, within 5 min)
// ============================================
router.delete(
  '/messages/:messageId',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { messageId } = req.params;

    const message = await prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      return errorResponse(res, 'Message not found', 404);
    }

    if (message.senderId !== authReq.user.id) {
      return errorResponse(res, 'You can only delete your own messages', 403);
    }

    // Check 5 minute window
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    if (message.createdAt < fiveMinutesAgo) {
      return errorResponse(res, 'Pesan hanya bisa dihapus dalam 5 menit setelah dikirim', 400);
    }

    await prisma.message.update({
      where: { id: messageId },
      data: { isDeleted: true, content: 'Pesan ini telah dihapus' },
    });

    io.to(message.roomId).emit('message_deleted', { messageId });

    return successResponse(res, null, 'Message deleted');
  })
);

export default router;

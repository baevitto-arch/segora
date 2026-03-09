import { Router, Response, Request } from 'express';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get user notifications
router.get(
  '/',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { page = 1, limit = 50, unreadOnly = false } = req.query;

    const where: Record<string, unknown> = {
      userId: authReq.user.id,
    };

    if (unreadOnly === 'true') {
      where.isRead = false;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    const total = await prisma.notification.count({ where });

    return successResponse(res, notifications, undefined, {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    });
  })
);

// Mark notification as read
router.patch(
  '/:id/read',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return errorResponse(res, 'Notification not found', 404);
    }

    if (notification.userId !== authReq.user.id) {
      return errorResponse(res, 'Access denied', 403);
    }

    await prisma.notification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return successResponse(res, null, 'Notification marked as read');
  })
);

// Mark all notifications as read
router.post(
  '/read-all',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    await prisma.notification.updateMany({
      where: {
        userId: authReq.user.id,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return successResponse(res, null, 'All notifications marked as read');
  })
);

// Delete notification
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      return errorResponse(res, 'Notification not found', 404);
    }

    if (notification.userId !== authReq.user.id) {
      return errorResponse(res, 'Access denied', 403);
    }

    await prisma.notification.delete({
      where: { id },
    });

    return successResponse(res, null, 'Notification deleted');
  })
);

// Get unread count
router.get(
  '/unread/count',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const count = await prisma.notification.count({
      where: {
        userId: authReq.user.id,
        isRead: false,
      },
    });

    return successResponse(res, { count });
  })
);

export default router;

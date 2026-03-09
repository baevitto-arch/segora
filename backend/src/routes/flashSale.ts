import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get active flash sales
router.get(
  '/',
  asyncHandler(async (_req: Request, res: Response) => {
    const now = new Date();

    const flashSales = await prisma.flashSale.findMany({
      where: {
        isActive: true,
        startTime: { lte: now },
        endTime: { gte: now },
      },
      include: {
        post: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                avatar: true,
                isVerified: true,
              },
            },
            campus: true,
          },
        },
        participations: {
          select: {
            userId: true,
            status: true,
          },
        },
      },
      orderBy: {
        startTime: 'desc',
      },
    });

    return successResponse(res, flashSales);
  })
);

// Get flash sale by ID
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const flashSale = await prisma.flashSale.findUnique({
      where: { id },
      include: {
        post: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                avatar: true,
                isVerified: true,
              },
            },
            campus: true,
          },
        },
      },
    });

    if (!flashSale) {
      return errorResponse(res, 'Flash sale not found', 404);
    }

    return successResponse(res, flashSale);
  })
);

// Create flash sale (seller only)
router.post(
  '/',
  authenticate,
  [
    body('postId').isUUID(),
    body('discountPercent').isFloat({ min: 1, max: 99 }),
    body('startTime').isISO8601(),
    body('endTime').isISO8601(),
    body('maxQuantity').isInt({ min: 1 }),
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

    const { postId, discountPercent, startTime, endTime, maxQuantity } = req.body;

    // Check if post belongs to user
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return errorResponse(res, 'Post not found', 404);
    }

    if (post.userId !== authReq.user.id) {
      return errorResponse(res, 'You can only create flash sale for your own posts', 403);
    }

    // Check if post already has flash sale
    const existingFlashSale = await prisma.flashSale.findUnique({
      where: { postId },
    });

    if (existingFlashSale) {
      return errorResponse(res, 'This post already has a flash sale', 400);
    }

    const flashSale = await prisma.flashSale.create({
      data: {
        postId,
        discountPercent: Number(discountPercent),
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        maxQuantity: Number(maxQuantity),
      },
      include: {
        post: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    return successResponse(res, flashSale, 'Flash sale created', undefined, 201);
  })
);

// Participate in flash sale
router.post(
  '/:id/participate',
  authenticate,
  [
    body('quantity').isInt({ min: 1 }),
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

    const { id } = req.params;
    const { quantity } = req.body;

    const flashSale = await prisma.flashSale.findUnique({
      where: { id },
      include: {
        post: true,
        participations: true,
      },
    });

    if (!flashSale) {
      return errorResponse(res, 'Flash sale not found', 404);
    }

    const now = new Date();

    if (flashSale.startTime > now) {
      return errorResponse(res, 'Flash sale has not started yet', 400);
    }

    if (flashSale.endTime < now) {
      return errorResponse(res, 'Flash sale has ended', 400);
    }

    if (!flashSale.isActive) {
      return errorResponse(res, 'Flash sale is not active', 400);
    }

    if (flashSale.soldQuantity + quantity > flashSale.maxQuantity) {
      return errorResponse(res, 'Not enough quantity available', 400);
    }

    // Check if user already participated
    const existingParticipation = flashSale.participations.find(
      (p) => p.userId === authReq.user!.id
    );

    if (existingParticipation) {
      return errorResponse(res, 'You already participated in this flash sale', 400);
    }

    // Calculate discounted price
    const discountMultiplier = 1 - flashSale.discountPercent.toNumber() / 100;
    const originalPrice = flashSale.post.price?.toNumber() || 0;
    const discountedPrice = originalPrice * discountMultiplier;
    const totalPrice = discountedPrice * quantity;

    const participation = await prisma.flashSaleParticipation.create({
      data: {
        flashSaleId: id,
        userId: authReq.user.id,
        quantity,
        totalPrice,
        status: 'CONFIRMED',
      },
    });

    // Update sold quantity
    await prisma.flashSale.update({
      where: { id },
      data: {
        soldQuantity: flashSale.soldQuantity + quantity,
      },
    });

    return successResponse(res, participation, 'Participated successfully', undefined, 201);
  })
);

// Delete flash sale
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { id } = req.params;

    const flashSale = await prisma.flashSale.findUnique({
      where: { id },
      include: { post: true },
    });

    if (!flashSale) {
      return errorResponse(res, 'Flash sale not found', 404);
    }

    if (flashSale.post.userId !== authReq.user.id) {
      return errorResponse(res, 'Access denied', 403);
    }

    await prisma.flashSale.delete({
      where: { id },
    });

    return successResponse(res, null, 'Flash sale deleted');
  })
);

export default router;

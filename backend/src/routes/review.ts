import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate } from '../middleware/auth';

const router = Router();

// Create review (after transaction)
router.post(
  '/',
  authenticate,
  [
    body('transactionId').isUUID(),
    body('rating').isInt({ min: 1, max: 5 }),
    body('comment').optional().trim(),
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

    const { transactionId, rating, comment } = req.body;

    // Check transaction exists and user is buyer
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        post: true,
        review: true,
      },
    });

    if (!transaction) {
      return errorResponse(res, 'Transaction not found', 404);
    }

    if (transaction.buyerId !== authReq.user.id) {
      return errorResponse(res, 'Only buyer can review this transaction', 403);
    }

    if (transaction.review) {
      return errorResponse(res, 'You already reviewed this transaction', 400);
    }

    if (transaction.status !== 'COMPLETED') {
      return errorResponse(res, 'Can only review completed transactions', 400);
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        transactionId,
        reviewerId: authReq.user.id,
        reviewedId: transaction.sellerId,
        rating,
        comment: comment || null,
      },
      include: {
        reviewer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            isVerified: true,
          },
        },
      },
    });

    // Update seller rating
    const sellerReviews = await prisma.review.findMany({
      where: { reviewedId: transaction.sellerId },
      select: { rating: true },
    });

    const averageRating = sellerReviews.reduce((sum, r) => sum + r.rating, 0) / sellerReviews.length;

    await prisma.user.update({
      where: { id: transaction.sellerId },
      data: {
        rating: averageRating,
        totalReviews: { increment: 1 },
      },
    });

    return successResponse(res, review, 'Review submitted', undefined, 201);
  })
);

// Get user reviews
router.get(
  '/user/:userId',
  asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;
    const { page = 1, limit = 20, rating } = req.query;

    const where: Record<string, unknown> = {
      reviewedId: userId,
    };

    if (rating) {
      where.rating = Number(rating);
    }

    const reviews = await prisma.review.findMany({
      where,
      include: {
        reviewer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            isVerified: true,
          },
        },
        transaction: {
          select: {
            post: {
              select: {
                id: true,
                title: true,
                images: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    const total = await prisma.review.count({ where });

    return successResponse(res, reviews, undefined, {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    });
  })
);

// Get review stats for user
router.get(
  '/user/:userId/stats',
  asyncHandler(async (req: Request, res: Response) => {
    const { userId } = req.params;

    const reviews = await prisma.review.findMany({
      where: { reviewedId: userId },
      select: { rating: true },
    });

    const stats = {
      totalReviews: reviews.length,
      averageRating: reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0,
      ratingBreakdown: {
        5: reviews.filter((r) => r.rating === 5).length,
        4: reviews.filter((r) => r.rating === 4).length,
        3: reviews.filter((r) => r.rating === 3).length,
        2: reviews.filter((r) => r.rating === 2).length,
        1: reviews.filter((r) => r.rating === 1).length,
      },
    };

    return successResponse(res, stats);
  })
);

// Mark review as helpful
router.post(
  '/:id/helpful',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      return errorResponse(res, 'Review not found', 404);
    }

    await prisma.review.update({
      where: { id },
      data: {
        helpful: { increment: 1 },
      },
    });

    return successResponse(res, null, 'Marked as helpful');
  })
);

// Update review (owner only)
router.patch(
  '/:id',
  authenticate,
  [
    body('rating').optional().isInt({ min: 1, max: 5 }),
    body('comment').optional().trim(),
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
    const { rating, comment } = req.body;

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      return errorResponse(res, 'Review not found', 404);
    }

    if (review.reviewerId !== authReq.user.id) {
      return errorResponse(res, 'You can only update your own reviews', 403);
    }

    const updatedReview = await prisma.review.update({
      where: { id },
      data: {
        ...(rating && { rating: Number(rating) }),
        ...(comment !== undefined && { comment }),
      },
      include: {
        reviewer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            isVerified: true,
          },
        },
      },
    });

    return successResponse(res, updatedReview, 'Review updated');
  })
);

// Delete review (owner only)
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      return errorResponse(res, 'Review not found', 404);
    }

    if (review.reviewerId !== authReq.user.id) {
      return errorResponse(res, 'You can only delete your own reviews', 403);
    }

    await prisma.review.delete({
      where: { id },
    });

    // Recalculate seller rating
    const sellerReviews = await prisma.review.findMany({
      where: { reviewedId: review.reviewedId },
      select: { rating: true },
    });

    const averageRating = sellerReviews.length > 0
      ? sellerReviews.reduce((sum, r) => sum + r.rating, 0) / sellerReviews.length
      : 0;

    await prisma.user.update({
      where: { id: review.reviewedId },
      data: {
        rating: averageRating,
        totalReviews: { decrement: 1 },
      },
    });

    return successResponse(res, null, 'Review deleted');
  })
);

export default router;

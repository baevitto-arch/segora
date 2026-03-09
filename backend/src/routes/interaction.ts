import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate } from '../middleware/auth';

const router = Router();

// Like a post
router.post(
  '/:postId/like',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { postId } = req.params;

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return errorResponse(res, 'Post not found', 404);
    }

    // Toggle like
    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: authReq.user.id,
        },
      },
    });

    if (existingLike) {
      // Unlike
      await prisma.like.delete({
        where: { id: existingLike.id },
      });
      return successResponse(res, { liked: false }, 'Post unliked');
    } else {
      // Like
      const like = await prisma.like.create({
        data: {
          postId,
          userId: authReq.user.id,
        },
      });
      
      // Create notification
      if (post.userId !== authReq.user.id) {
        await prisma.notification.create({
          data: {
            userId: post.userId,
            type: 'NEW_LIKE',
            title: 'Someone liked your post',
            message: `Your post "${post.title}" was liked`,
            data: { postId, likeId: like.id },
          },
        });
      }

      return successResponse(res, { liked: true }, 'Post liked');
    }
  })
);

// Comment on a post
router.post(
  '/:postId/comment',
  authenticate,
  [
    body('content').trim().notEmpty().isLength({ max: 1000 }),
    body('parentId').optional().isUUID(),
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

    const { postId } = req.params;
    const { content, parentId } = req.body;

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return errorResponse(res, 'Post not found', 404);
    }

    // If replying to a comment, check if parent comment exists
    if (parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: parentId },
      });
      if (!parentComment || parentComment.postId !== postId) {
        return errorResponse(res, 'Parent comment not found', 404);
      }
    }

    const comment = await prisma.comment.create({
      data: {
        postId,
        userId: authReq.user.id,
        content,
        parentId: parentId || null,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            isVerified: true,
          },
        },
      },
    });

    // Create notification (if not own post)
    if (post.userId !== authReq.user.id) {
      await prisma.notification.create({
        data: {
          userId: post.userId,
          type: 'NEW_COMMENT',
          title: 'Someone commented on your post',
          message: `Your post "${post.title}" received a comment`,
          data: { postId, commentId: comment.id },
        },
      });
    }

    return successResponse(res, comment, 'Comment added', undefined, 201);
  })
);

// Get comments for a post
router.get(
  '/:postId/comments',
  asyncHandler(async (req: Request, res: Response) => {
    const { postId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const comments = await prisma.comment.findMany({
      where: {
        postId,
        parentId: null, // Only top-level comments
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            isVerified: true,
          },
        },
        replies: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                avatar: true,
                isVerified: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    return successResponse(res, comments);
  })
);

// Delete comment
router.delete(
  '/comment/:commentId',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { commentId } = req.params;

    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return errorResponse(res, 'Comment not found', 404);
    }

    if (comment.userId !== authReq.user.id) {
      return errorResponse(res, 'You can only delete your own comments', 403);
    }

    await prisma.comment.delete({
      where: { id: commentId },
    });

    return successResponse(res, null, 'Comment deleted');
  })
);

// Save/Bookmark a post
router.post(
  '/:postId/save',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { postId } = req.params;

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return errorResponse(res, 'Post not found', 404);
    }

    // Toggle save
    const existingSave = await prisma.savedPost.findUnique({
      where: {
        postId_userId: {
          postId,
          userId: authReq.user.id,
        },
      },
    });

    if (existingSave) {
      // Unsave
      await prisma.savedPost.delete({
        where: { id: existingSave.id },
      });
      return successResponse(res, { saved: false }, 'Post unsaved');
    } else {
      // Save
      await prisma.savedPost.create({
        data: {
          postId,
          userId: authReq.user.id,
        },
      });
      return successResponse(res, { saved: true }, 'Post saved');
    }
  })
);

// Get user's saved posts
router.get(
  '/saved',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };
    
    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { page = 1, limit = 20 } = req.query;

    const savedPosts = await prisma.savedPost.findMany({
      where: {
        userId: authReq.user.id,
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
            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    });

    return successResponse(res, savedPosts.map(sp => sp.post));
  })
);

// Report a post
router.post(
  '/:postId/report',
  authenticate,
  [
    body('reason').isIn(['SPAM', 'FRAUD', 'INAPPROPRIATE', 'DUPLICATE', 'WRONG_CATEGORY', 'OTHER']),
    body('description').optional().trim(),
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

    const { postId } = req.params;
    const { reason, description } = req.body;

    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return errorResponse(res, 'Post not found', 404);
    }

    // Check if already reported
    const existingReport = await prisma.report.findFirst({
      where: {
        postId,
        reporterId: authReq.user.id,
        status: 'PENDING',
      },
    });

    if (existingReport) {
      return errorResponse(res, 'You have already reported this post', 400);
    }

    const report = await prisma.report.create({
      data: {
        postId,
        reporterId: authReq.user.id,
        reason,
        description: description || null,
      },
    });

    // Update post status if multiple reports
    const reportCount = await prisma.report.count({
      where: { postId, status: 'PENDING' },
    });

    if (reportCount >= 3) {
      await prisma.post.update({
        where: { id: postId },
        data: { status: 'REPORTED' },
      });
    }

    return successResponse(res, report, 'Report submitted', undefined, 201);
  })
);

export default router;

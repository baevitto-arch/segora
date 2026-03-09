import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate, AuthRequest } from '../middleware/auth';
import bcryptjs from 'bcryptjs';
import { upload, uploadToSupabase } from '../utils/upload';


const router = Router();

interface UpdateProfileBody {
  fullName?: string;
  phone?: string;
  bio?: string;
  avatar?: string;
}

// Get user profile by ID
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        campus: true,
        _count: {
          select: {
            posts: true,
            reviewsReceived: true,
          },
        },
      },
    });

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, {
      id: user.id,
      fullName: user.fullName,
      avatar: user.avatar,
      bio: user.bio,
      phone: user.phone,
      campus: {
        id: user.campus.id,
        name: user.campus.name,
        type: user.campus.type,
      },
      isVerified: user.isVerified,
      verifiedBadge: user.verifiedBadge,
      rating: user.rating,
      totalReviews: user.totalReviews,
      totalSales: user.totalSales,
      memberSince: user.createdAt,
      lastActive: user.lastActive,
      stats: {
        totalPosts: user._count.posts,
        totalReviews: user._count.reviewsReceived,
      },
    });
  })
);

// Update current user profile
router.patch(
  '/profile',
  authenticate,
  [
    body('fullName').optional().trim().notEmpty(),
    body('phone').optional().trim(),
    body('bio').optional().trim(),
    body('avatar').optional().isURL(),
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

    const body = req.body as UpdateProfileBody;
    const { fullName, phone, bio, avatar } = body;

    const user = await prisma.user.update({
      where: { id: authReq.user.id },
      data: {
        ...(fullName && { fullName }),
        ...(phone && { phone }),
        ...(bio && { bio }),
        ...(avatar && { avatar }),
      },
      include: {
        campus: true,
      },
    });

    return successResponse(
      res,
      {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        avatar: user.avatar,
        bio: user.bio,
        campus: {
          id: user.campus.id,
          name: user.campus.name,
          type: user.campus.type,
        },
        isVerified: user.isVerified,
        rating: user.rating,
        totalReviews: user.totalReviews,
      },
      'Profile updated successfully'
    );
  })
);

// Endpoint Toggle-seller removed

// Change password
router.post(
  '/change-password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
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

    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: authReq.user.id },
    });

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    // Verify current password
    const isPasswordValid = await bcryptjs.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      return errorResponse(res, 'Current password is incorrect', 400);
    }

    // Hash new password
    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id: authReq.user.id },
      data: {
        password: hashedPassword,
      },
    });

    return successResponse(res, null, 'Password changed successfully');
  })
);

// Get user's posts
router.get(
  '/:id/posts',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { type, status, page = 1, limit = 20 } = req.query;

    const where: Record<string, unknown> = {
      userId: id,
      status: 'ACTIVE',
    };

    if (type) {
      where.type = type as string;
    }

    if (status) {
      where.status = status as string;
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          campus: true,
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
      }),
      prisma.post.count({ where }),
    ]);

    return successResponse(res, posts, undefined, {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    });
  })
);

// Upload avatar
router.post(
  '/upload-avatar',
  authenticate,
  upload.single('avatar'),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }
    if (!req.file) {
      return errorResponse(res, 'File gambar diperlukan', 400);
    }

    const avatarUrl = await uploadToSupabase(req.file, 'avatars');

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatar: avatarUrl },
    });

    return successResponse(res, { avatar: user.avatar }, 'Avatar berhasil diupload');
  })
);

export default router;

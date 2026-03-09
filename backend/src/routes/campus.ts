import { Router, Response, Request } from 'express';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { optionalAuth } from '../middleware/auth';

const router = Router();

// Get all campuses (with filtering)
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const { type, province, search, limit = 50 } = req.query;

    const where: Record<string, unknown> = {
      isActive: true,
    };

    if (type) {
      where.type = type as string;
    }

    if (province) {
      where.province = province as string;
    }

    if (search) {
      where.name = {
        contains: search as string,
        mode: 'insensitive',
      };
    }

    const campuses = await prisma.campus.findMany({
      where,
      orderBy: { name: 'asc' },
      take: Number(limit),
      include: {
        _count: {
          select: {
            users: true,
            posts: true,
          },
        },
      },
    });

    return successResponse(res, campuses);
  })
);

// Get campus by ID
router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const campus = await prisma.campus.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            posts: true,
          },
        },
      },
    });

    if (!campus) {
      return errorResponse(res, 'Campus not found', 404);
    }

    return successResponse(res, campus);
  })
);

// Get campus stats
router.get(
  '/:id/stats',
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const campus = await prisma.campus.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            isVerified: true,
          },
        },
        posts: {
          select: {
            type: true,
            status: true,
          },
        },
      },
    });

    if (!campus) {
      return errorResponse(res, 'Campus not found', 404);
    }

    const stats = {
      totalUsers: campus.users.length,
      totalVerified: campus.users.filter((u) => u.isVerified).length,
      totalPosts: campus.posts.length,
      postsForSale: campus.posts.filter((p) => p.type === 'JUAL' && p.status === 'ACTIVE').length,
      postsWanted: campus.posts.filter((p) => p.type === 'CARI' && p.status === 'ACTIVE').length,
    };

    return successResponse(res, stats);
  })
);

export default router;

import { Router, Response, Request } from 'express';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { optionalAuth } from '../middleware/auth';

const router = Router();

// Get trending posts (Lagi Dicari)
router.get(
  '/trending',
  optionalAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const { campusId, limit = 20 } = req.query;

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Algorithm: Score based on views, likes, comments, and recency
    const posts = await prisma.post.findMany({
      where: {
        status: 'ACTIVE',
        createdAt: { gte: sevenDaysAgo },
        ...(campusId && { campusId: campusId as string }),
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
        campus: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        views: 'desc',
      },
      take: Number(limit),
    });

    // Calculate trending score
    const trendingPosts = posts.map((post) => {
      const views = post.views;
      const likes = post._count.likes;
      const comments = post._count.comments;
      const ageInHours = (now.getTime() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60);
      
      // Trending score formula:
      // - Views: 1 point per view
      // - Likes: 10 points per like
      // - Comments: 5 points per comment
      // - Recency: Divide by age in hours (newer = higher score)
      const score = (views + (likes * 10) + (comments * 5)) / (Math.max(ageInHours, 1) ** 0.5);

      return {
        ...post,
        trendingScore: Math.round(score * 100) / 100,
      };
    });

    // Sort by trending score
    trendingPosts.sort((a, b) => b.trendingScore - a.trendingScore);

    return successResponse(res, trendingPosts);
  })
);

// Get trending searches
router.get(
  '/searches',
  asyncHandler(async (req: Request, res: Response) => {
    const { campusId, limit = 10 } = req.query;

    const searches = await prisma.trendingSearch.findMany({
      where: {
        ...(campusId && { campusId: campusId as string }),
      },
      orderBy: { count: 'desc' },
      take: Number(limit),
    });

    return successResponse(res, searches);
  })
);

// Track search
router.post(
  '/track-search',
  asyncHandler(async (req: Request, res: Response) => {
    const { term, campusId, category } = req.body;

    if (!term) {
      return errorResponse(res, 'Search term required', 400);
    }

    // Upsert trending search
    await prisma.trendingSearch.upsert({
      where: {
        term_campusId_category: {
          term,
          campusId: campusId || null,
          category: category || null,
        },
      },
      update: {
        count: { increment: 1 },
        lastSearched: new Date(),
      },
      create: {
        term,
        campusId: campusId || null,
        category: category || null,
        count: 1,
      },
    });

    return successResponse(res, null, 'Search tracked');
  })
);

// Get wanted posts (CARI type) with high demand
router.get(
  '/wanted/high-demand',
  optionalAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const { campusId, limit = 20 } = req.query;

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get CARI posts with most engagement
    const wantedPosts = await prisma.post.findMany({
      where: {
        type: 'CARI',
        status: 'ACTIVE',
        createdAt: { gte: thirtyDaysAgo },
        ...(campusId && { campusId: campusId as string }),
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
        campus: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: Number(limit),
    });

    // Calculate demand score
    const highDemandPosts = wantedPosts.map((post) => {
      const likes = post._count.likes;
      const comments = post._count.comments;
      const views = post.views;
      const ageInDays = (now.getTime() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      
      // Demand score: engagement per day
      const score = ((likes * 10) + (comments * 5) + views) / (Math.max(ageInDays, 1) ** 0.8);

      return {
        ...post,
        demandScore: Math.round(score * 100) / 100,
      };
    });

    highDemandPosts.sort((a, b) => b.demandScore - a.demandScore);

    return successResponse(res, highDemandPosts);
  })
);

// Get similar wanted posts based on category
router.get(
  '/wanted/similar/:postId',
  optionalAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const { postId } = req.params;
    const { limit = 10 } = req.query;

    const referencePost = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        category: true,
        campusId: true,
        type: true,
      },
    });

    if (!referencePost) {
      return errorResponse(res, 'Post not found', 404);
    }

    const similarPosts = await prisma.post.findMany({
      where: {
        type: 'CARI',
        category: referencePost.category,
        campusId: referencePost.campusId,
        status: 'ACTIVE',
        id: { not: postId },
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
        campus: true,
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: Number(limit),
    });

    return successResponse(res, similarPosts);
  })
);

export default router;

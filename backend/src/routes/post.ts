import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';
import { upload, uploadToSupabase } from '../utils/upload';

const router = Router();

interface CreatePostBody {
  type: 'JUAL' | 'CARI';
  title: string;
  description: string;
  category: string;
  price?: number;
  originalPrice?: number;
  condition?: 'BARU' | 'BEKAS_LAYAK' | 'BEKAS_RUSAK';
  location?: string;
  isNegotiable?: boolean;
  images?: string[];
}

// Get all posts (feed)
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const {
      campusId,
      type,
      category,
      search,
      minPrice,
      maxPrice,
      condition,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
    } = req.query;

    const where: Record<string, unknown> = {
      status: 'ACTIVE',
    };

    if (campusId) {
      where.campusId = campusId as string;
    }

    if (type) {
      where.type = type as string;
    }

    if (category) {
      where.category = category as string;
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (minPrice || maxPrice) {
      const priceFilter: Record<string, number> = {};
      if (minPrice) priceFilter.gte = Number(minPrice);
      if (maxPrice) priceFilter.lte = Number(maxPrice);
      where.price = priceFilter;
    }

    if (condition) {
      where.condition = condition as string;
    }

    const orderBy: Record<string, unknown> = {};
    switch (sortBy) {
      case 'newest':
        orderBy.createdAt = 'desc';
        break;
      case 'oldest':
        orderBy.createdAt = 'asc';
        break;
      case 'price_low':
        orderBy.price = 'asc';
        break;
      case 'price_high':
        orderBy.price = 'desc';
        break;
      case 'popular':
        orderBy.views = 'desc';
        break;
      default:
        orderBy.createdAt = 'desc';
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              avatar: true,
              isVerified: true,
              rating: true,
            },
          },
          campus: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
        },
        orderBy,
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

// Get post by ID
router.get(
  '/:id',
  optionalAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            isVerified: true,
            rating: true,
            totalReviews: true,
          },
        },
        campus: true,
        likes: {
          select: {
            userId: true,
          },
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    if (!post) {
      return errorResponse(res, 'Post not found', 404);
    }

    // Increment views
    await prisma.post.update({
      where: { id },
      data: {
        views: post.views + 1,
      },
    });

    return successResponse(res, post);
  })
);

// Create post
router.post(
  '/',
  authenticate,
  [
    body('type').isIn(['JUAL', 'CARI']),
    body('title').trim().notEmpty().isLength({ max: 200 }),
    body('description').trim().notEmpty(),
    body('category').trim().notEmpty(),
    body('price').optional().isNumeric(),
    body('originalPrice').optional().isNumeric(),
    body('condition').optional().isIn(['BARU', 'BEKAS_LAYAK', 'BEKAS_RUSAK']),
    body('location').optional().trim(),
    body('isNegotiable').optional().isBoolean(),
    body('images').optional().isArray(),
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, errors.array()[0].msg, 400);
    }

    const authReq = req as Request & { user?: { id: string; campusId: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const body = req.body as CreatePostBody;
    const {
      type,
      title,
      description,
      category,
      price,
      originalPrice,
      condition,
      location,
      isNegotiable,
      images,
    } = body;

    const post = await prisma.post.create({
      data: {
        type,
        title,
        description,
        category,
        price: price ? Number(price) : null,
        originalPrice: originalPrice ? Number(originalPrice) : null,
        condition: condition || null,
        location: location || null,
        isNegotiable: isNegotiable || false,
        images: images || [],
        userId: authReq.user.id,
        campusId: authReq.user.campusId,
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
      },
    });

    return successResponse(res, post, 'Post created successfully', undefined, 201);
  })
);

// Update post
router.patch(
  '/:id',
  authenticate,
  [
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('description').optional().trim().notEmpty(),
    body('category').optional().trim().notEmpty(),
    body('price').optional().isNumeric(),
    body('originalPrice').optional().isNumeric(),
    body('condition').optional().isIn(['BARU', 'BEKAS_LAYAK', 'BEKAS_RUSAK']),
    body('location').optional().trim(),
    body('isNegotiable').optional().isBoolean(),
    body('images').optional().isArray(),
    body('status').optional().isIn(['ACTIVE', 'SOLD', 'INACTIVE']),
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
    const body = req.body as Partial<CreatePostBody> & { status?: string };

    // Check if post exists and belongs to user
    const existingPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      return errorResponse(res, 'Post not found', 404);
    }

    if (existingPost.userId !== authReq.user.id) {
      return errorResponse(res, 'You can only update your own posts', 403);
    }

    const updateData: Record<string, unknown> = {};
    if (body.title) updateData.title = body.title;
    if (body.description) updateData.description = body.description;
    if (body.category) updateData.category = body.category;
    if (body.price !== undefined) updateData.price = Number(body.price);
    if (body.originalPrice !== undefined) updateData.originalPrice = Number(body.originalPrice);
    if (body.condition) updateData.condition = body.condition;
    if (body.location !== undefined) updateData.location = body.location;
    if (body.isNegotiable !== undefined) updateData.isNegotiable = body.isNegotiable;
    if (body.images) updateData.images = body.images;
    if (body.status) updateData.status = body.status;

    const post = await prisma.post.update({
      where: { id },
      data: updateData,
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
    });

    return successResponse(res, post, 'Post updated successfully');
  })
);

// Delete post
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { id } = req.params;

    // Check if post exists and belongs to user
    const existingPost = await prisma.post.findUnique({
      where: { id },
    });

    if (!existingPost) {
      return errorResponse(res, 'Post not found', 404);
    }

    if (existingPost.userId !== authReq.user.id) {
      return errorResponse(res, 'You can only delete your own posts', 403);
    }

    // Soft delete - set status to DELETED
    await prisma.post.update({
      where: { id },
      data: {
        status: 'DELETED',
      },
    });

    return successResponse(res, null, 'Post deleted successfully');
  })
);

// Get user's own posts
router.get(
  '/my/posts',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const { status, type, page = 1, limit = 20 } = req.query;

    const where: Record<string, unknown> = {
      userId: authReq.user.id,
    };

    if (status) {
      where.status = status as string;
    }

    if (type) {
      where.type = type as string;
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

// Upload gambar untuk postingan (Supabase Storage)
router.post(
  '/upload-images',
  authenticate,
  upload.array('images', 5),
  asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return errorResponse(res, 'File gambar diperlukan', 400);
    }

    const uploadPromises = files.map((file) =>
      uploadToSupabase(file, 'posts')
    );

    const urls = await Promise.all(uploadPromises);

    return successResponse(res, { urls }, 'Gambar berhasil diupload');
  })
);

export default router;

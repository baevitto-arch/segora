import { Router, Response, Request } from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../config/database';
import { asyncHandler, successResponse, errorResponse } from '../utils/response';
import { authenticate } from '../middleware/auth';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import bcryptjs from 'bcryptjs';

const router = Router();

interface RegisterBody {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  campusId: string;
}

interface LoginBody {
  email: string;
  password: string;
}

// Register
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('fullName').trim().notEmpty(),
    body('campusId').isUUID(),
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, errors.array()[0].msg, 400);
    }

    const body = req.body as RegisterBody;
    const { email, password, fullName, phone, campusId } = body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return errorResponse(res, 'Email already registered', 400);
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        phone,
        campusId,
      },
    });

    // Generate JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        campusId: user.campusId,
        isVerified: user.isVerified,
        isAdmin: user.isAdmin,
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn as any }
    );

    return successResponse(
      res,
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          campusId: user.campusId,
          isVerified: user.isVerified,
          isAdmin: user.isAdmin,
          avatar: user.avatar,
          bio: user.bio,
        },
        token,
      },
      'Registration successful'
    );
  })
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return errorResponse(res, errors.array()[0].msg, 400);
    }

    const body = req.body as LoginBody;
    const { email, password } = body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        campus: true,
      },
    });

    if (!user) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid email or password', 401);
    }

    // Check if account is active
    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated', 403);
    }

    // Update last active
    await prisma.user.update({
      where: { id: user.id },
      data: { lastActive: new Date() },
    });

    // Generate JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        campusId: user.campusId,
        isVerified: user.isVerified,
        isAdmin: user.isAdmin,
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn as any }
    );

    return successResponse(
      res,
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          campusId: user.campusId,
          campus: {
            id: user.campus.id,
            name: user.campus.name,
            type: user.campus.type,
          },
          isVerified: user.isVerified,
          isAdmin: user.isAdmin,
          avatar: user.avatar,
          bio: user.bio,
          rating: user.rating,
          totalReviews: user.totalReviews,
        },
        token,
      },
      'Login successful'
    );
  })
);

// Get current user
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const authReq = req as Request & { user?: { id: string } };

    if (!authReq.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: authReq.user.id },
      include: {
        campus: true,
      },
    });

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    return successResponse(res, {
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
      isAdmin: user.isAdmin,
      verifiedBadge: user.verifiedBadge,
      rating: user.rating,
      totalReviews: user.totalReviews,
      totalSales: user.totalSales,
      createdAt: user.createdAt,
    });
  })
);

export default router;

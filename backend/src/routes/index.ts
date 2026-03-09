import { Router } from 'express';
import authRoutes from './auth';
import campusRoutes from './campus';
import userRoutes from './user';
import postRoutes from './post';
import interactionRoutes from './interaction';
import chatRoutes from './chat';
import notificationRoutes from './notification';
import flashSaleRoutes from './flashSale';
import trendingRoutes from './trending';
import reviewRoutes from './review';
import transactionRoutes from './transaction';
import adminRoutes from './admin';

const router = Router();

router.use('/auth', authRoutes);
router.use('/campus', campusRoutes);
router.use('/user', userRoutes);
router.use('/posts', postRoutes);
router.use('/interactions', interactionRoutes);
router.use('/chat', chatRoutes);
router.use('/notifications', notificationRoutes);
router.use('/flash-sales', flashSaleRoutes);
router.use('/trending', trendingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/transactions', transactionRoutes);
router.use('/admin', adminRoutes);

// Health check for API
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Segora API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;

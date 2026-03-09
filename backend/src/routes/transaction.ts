import { Router, Response } from 'express';
import { prisma } from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { sendResponse, sendError } from '../utils/response';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticate);

// ============================================
// GET /api/transactions/my
// Get current user's transactions (as buyer or seller)
// ============================================
router.get('/my', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { role, status, page = 1, limit = 10 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Build where clause
    const whereClause: any = {
      OR: [
        { buyerId: userId },
        { sellerId: userId },
      ],
    };

    // Filter by role (buyer/seller)
    if (role === 'buyer') {
      whereClause.buyerId = userId;
    } else if (role === 'seller') {
      whereClause.sellerId = userId;
    }

    // Filter by status
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where: whereClause,
        include: {
          buyer: {
            select: {
              id: true,
              fullName: true,
              avatar: true,
              email: true,
              isVerified: true,
              verifiedBadge: true,
            },
          },
          seller: {
            select: {
              id: true,
              fullName: true,
              avatar: true,
              email: true,
              isVerified: true,
              verifiedBadge: true,
            },
          },
          post: {
            select: {
              id: true,
              title: true,
              type: true,
              images: true,
              price: true,
              category: true,
            },
          },
          review: {
            select: {
              id: true,
              rating: true,
              comment: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.transaction.count({ where: whereClause }),
    ]);

    sendResponse(res, {
      message: 'Transactions retrieved successfully',
      data: {
        transactions,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get transactions', error.message);
  }
});

// ============================================
// GET /api/transactions/:id
// Get transaction detail by ID
// ============================================
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
            phone: true,
            isVerified: true,
            verifiedBadge: true,
            rating: true,
            totalReviews: true,
          },
        },
        seller: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
            phone: true,
            isVerified: true,
            verifiedBadge: true,
            rating: true,
            totalReviews: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            description: true,
            type: true,
            images: true,
            price: true,
            category: true,
            condition: true,
          },
        },
        review: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            reviewer: {
              select: {
                id: true,
                fullName: true,
                avatar: true,
                isVerified: true,
              },
            },
          },
        },
      },
    });

    if (!transaction) {
      return sendError(res, 404, 'Transaction not found');
    }

    // Check if user is buyer or seller
    if (transaction.buyerId !== userId && transaction.sellerId !== userId) {
      return sendError(res, 403, 'You do not have access to this transaction');
    }

    sendResponse(res, {
      message: 'Transaction retrieved successfully',
      data: transaction,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get transaction', error.message);
  }
});

// ============================================
// POST /api/transactions
// Create new transaction (buy a post)
// ============================================
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { postId, quantity = 1, shippingAddress, notes } = req.body;

    // Validate required fields
    if (!postId) {
      return sendError(res, 400, 'Post ID is required');
    }

    // Get post details
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { user: true },
    });

    if (!post) {
      return sendError(res, 404, 'Post not found');
    }

    if (post.status === 'SOLD' || post.status === 'INACTIVE') {
      return sendError(res, 400, 'This post is no longer available');
    }

    if (post.userId === userId) {
      return sendError(res, 400, 'You cannot buy your own post');
    }

    if (!post.price) {
      return sendError(res, 400, 'This post does not have a price');
    }

    const price = Number(post.price);
    const totalPrice = price * quantity;

    // Create transaction
    const transaction = await prisma.transaction.create({
      data: {
        buyerId: userId as string,
        sellerId: post.userId,
        postId,
        price,
        quantity,
        totalPrice,
        shippingAddress,
        notes,
        status: 'PENDING',
      },
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            images: true,
            price: true,
          },
        },
      },
    });

    // Fetch current user details for the notification
    const currentUser = await prisma.user.findUnique({
      where: { id: req.user?.id as string },
      select: { fullName: true }
    });
    const senderName = currentUser?.fullName || 'User';

    // Create notification for recipient
    const notifyUserId = post.userId === req.user?.id ? transaction.buyerId : transaction.sellerId;

    await prisma.notification.create({
      data: {
        userId: notifyUserId,
        type: 'TRANSACTION_UPDATE',
        title: 'New Transaction',
        message: `${senderName} wants to ${post.type === 'JUAL' ? 'buy' : 'sell'} "${post.title}"`,
        data: {
          transactionId: transaction.id,
          postId: post.id,
          buyerName: senderName,
        },
      },
    });

    sendResponse(res, {
      message: 'Transaction created successfully',
      data: transaction,
      statusCode: 201,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to create transaction', error.message);
  }
});

// ============================================
// PATCH /api/transactions/:id/status
// Update transaction status
// ============================================
router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const userId = req.user?.id;

    if (!status) {
      return sendError(res, 400, 'Status is required');
    }

    const validStatuses = [
      'PENDING',
      'CONFIRMED',
      'PAID',
      'SHIPPED',
      'DELIVERED',
      'COMPLETED',
      'CANCELLED',
      'REFUNDED',
    ];

    if (!validStatuses.includes(status)) {
      return sendError(res, 400, 'Invalid status');
    }

    // Get transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return sendError(res, 404, 'Transaction not found');
    }

    // Check permissions
    const isBuyer = String(transaction.buyerId) === String(userId);
    const isSeller = String(transaction.sellerId) === String(userId);

    console.log('[DEBUG /transactions/:id/status]', {
      status,
      userId,
      buyerId: transaction.buyerId,
      sellerId: transaction.sellerId,
      isBuyer,
      isSeller
    });

    if (!isBuyer && !isSeller) {
      return sendError(res, 403, 'You do not have access to this transaction');
    }

    // Status transition rules
    const statusTransitions: Record<string, string[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PAID', 'CANCELLED'],
      PAID: ['SHIPPED'],
      SHIPPED: ['DELIVERED'],
      DELIVERED: ['COMPLETED'],
      COMPLETED: [],
      CANCELLED: [],
      REFUNDED: [],
    };

    const allowedTransitions = statusTransitions[transaction.status];
    if (!allowedTransitions.includes(status)) {
      return sendError(
        res,
        400,
        `Cannot transition from ${transaction.status} to ${status}`
      );
    }

    // Additional permission checks for status changes
    if (status === 'CONFIRMED' && !isSeller) return sendError(res, 403, 'Hanya penjual yang dapat mengkonfirmasi pesanan');
    if (status === 'SHIPPED' && !isSeller) return sendError(res, 403, 'Hanya penjual yang dapat menandai pesanan dikirim');
    if (status === 'PAID' && !isBuyer) return sendError(res, 403, 'Hanya pembeli yang dapat menandai sudah bayar');
    if (status === 'DELIVERED' && !isBuyer) return sendError(res, 403, 'Hanya pembeli yang dapat menandai pesanan diterima');
    if (status === 'COMPLETED' && !isBuyer) return sendError(res, 403, 'Hanya pembeli yang dapat menyelesaikan pesanan');
    if (status === 'CANCELLED' && !isBuyer && !isSeller) return sendError(res, 403, 'Only buyer or seller can cancel');

    // Update transaction
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: { status },
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            images: true,
          },
        },
      },
    });

    // Update post status if transaction is completed
    if (status === 'COMPLETED') {
      await prisma.post.update({
        where: { id: transaction.postId },
        data: { status: 'SOLD' },
      });

      // Update seller's total sales
      await prisma.user.update({
        where: { id: transaction.sellerId },
        data: {
          totalSales: { increment: 1 },
        },
      });
    }

    // Create notification
    const recipientId = isBuyer ? transaction.sellerId : transaction.buyerId;

    await prisma.notification.create({
      data: {
        userId: recipientId,
        type: 'TRANSACTION_UPDATE',
        title: `Transaction ${status}`,
        message: `Your transaction (ID: ${transaction.id}) has been updated to ${status}`,
        data: {
          transactionId: transaction.id,
          postId: transaction.postId,
          status,
        },
      },
    });

    sendResponse(res, {
      message: `Transaction updated to ${status}`,
      data: updatedTransaction,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to update transaction', error.message);
  }
});

// ============================================
// PATCH /api/transactions/:id
// Update transaction details (shipping info, notes)
// ============================================
router.patch('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { shippingAddress, trackingNumber, notes, paymentMethod } = req.body;
    const userId = req.user?.id;

    // Get transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return sendError(res, 404, 'Transaction not found');
    }

    // Check permissions
    if (transaction.buyerId !== userId && transaction.sellerId !== userId) {
      return sendError(res, 403, 'You do not have access to this transaction');
    }

    // Build update data
    const updateData: any = {};
    if (shippingAddress !== undefined) updateData.shippingAddress = shippingAddress;
    if (trackingNumber !== undefined) updateData.trackingNumber = trackingNumber;
    if (notes !== undefined) updateData.notes = notes;
    if (paymentMethod !== undefined) updateData.paymentMethod = paymentMethod;

    // Update transaction
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: updateData,
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            images: true,
          },
        },
      },
    });

    sendResponse(res, {
      message: 'Transaction updated successfully',
      data: updatedTransaction,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to update transaction', error.message);
  }
});

// ============================================
// DELETE /api/transactions/:id
// Cancel transaction (soft delete)
// ============================================
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // Get transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: { post: { select: { title: true } } }
    });

    if (!transaction) {
      return sendError(res, 404, 'Transaction not found');
    }

    // Only buyer or seller can cancel
    if (transaction.buyerId !== userId && transaction.sellerId !== userId) {
      return sendError(res, 403, 'You do not have access to this transaction');
    }

    // Can only cancel if not completed
    if (['COMPLETED', 'REFUNDED'].includes(transaction.status)) {
      return sendError(res, 400, 'Cannot cancel completed or refunded transaction');
    }

    // Update transaction status to cancelled
    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        buyer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
            email: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            images: true,
          },
        },
      },
    });

    // Create notification
    const recipientId = transaction.buyerId === userId ? transaction.sellerId : transaction.buyerId;

    await prisma.notification.create({
      data: {
        userId: recipientId,
        type: 'TRANSACTION_UPDATE',
        title: 'Transaction Cancelled',
        message: `The transaction for "${transaction.post.title}" has been cancelled`,
        data: {
          transactionId: id,
          postId: transaction.postId,
        },
      },
    });

    sendResponse(res, {
      message: 'Transaction cancelled successfully',
      data: updatedTransaction,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to cancel transaction', error.message);
  }
});

// ============================================
// GET /api/transactions/:id/review-status
// Check if transaction can be reviewed
// ============================================
router.get('/:id/review-status', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        review: true,
      },
    });

    if (!transaction) {
      return sendError(res, 404, 'Transaction not found');
    }

    // Only buyer can review
    if (transaction.buyerId !== userId) {
      return sendError(res, 403, 'Only buyer can review this transaction');
    }

    const canReview =
      transaction.status === 'COMPLETED' &&
      !transaction.review;

    sendResponse(res, {
      message: 'Review status retrieved successfully',
      data: {
        canReview,
        hasReview: !!transaction.review,
        transactionStatus: transaction.status,
        review: transaction.review
          ? {
            id: transaction.review.id,
            rating: transaction.review.rating,
            comment: transaction.review.comment,
          }
          : null,
      },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get review status', error.message);
  }
});

export default router;

import { Router, Response } from 'express';
import { prisma } from '../config/database';
import { authenticate, AuthRequest } from '../middleware/auth';
import { sendResponse, sendError } from '../utils/response';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticate);

// ============================================
// ADMIN MIDDLEWARE - Check if user is admin
// ============================================
const adminMiddleware = async (req: AuthRequest, res: Response, next: Function) => {
  try {
    const userId = req.user?.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isAdmin: true, email: true },
    });

    if (!user || !user.isAdmin) {
      return sendError(res, 403, 'Admin access required');
    }

    next();
  } catch (error: any) {
    sendError(res, 500, 'Failed to verify admin status', error.message);
  }
};

// Apply admin middleware to all routes
router.use(adminMiddleware);

// ============================================
// DASHBOARD & ANALYTICS
// ============================================

// GET /api/admin/dashboard - Get dashboard overview
router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    const adminId = req.user!.id;

    // Get counts
    const [
      totalUsers,
      activeUsers,
      totalPosts,
      activePosts,
      totalReports,
      pendingReports,
      totalTransactions,
      totalRevenue,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.post.count(),
      prisma.post.count({ where: { status: 'ACTIVE' } }),
      prisma.report.count(),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.transaction.count(),
      prisma.transaction.aggregate({
        _sum: { totalPrice: true },
        where: { status: 'COMPLETED' },
      }),
    ]);

    // Get recent activities
    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        campus: { select: { name: true } },
        createdAt: true,
      },
    });

    const recentPosts = await prisma.post.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true, email: true } },
        campus: { select: { name: true } },
      },
    });

    const pendingReportsList = await prisma.report.findMany({
      where: { status: 'PENDING' },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { fullName: true, email: true } },
        post: {
          select: {
            title: true,
            type: true,
          },
        },
      },
    });

    // Get statistics (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const newUsersLast7Days = await prisma.user.count({
      where: { createdAt: { gte: sevenDaysAgo } },
    });

    const newPostsLast7Days = await prisma.post.count({
      where: { createdAt: { gte: sevenDaysAgo } },
    });

    const transactionsLast7Days = await prisma.transaction.count({
      where: { createdAt: { gte: sevenDaysAgo } },
    });

    // Log admin activity
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action: 'SYSTEM_CONFIG',
        targetType: 'DASHBOARD',
        targetId: 'view',
        details: { action: 'view_dashboard' },
      },
    });

    sendResponse(res, {
      message: 'Dashboard data retrieved successfully',
      data: {
        overview: {
          totalUsers,
          activeUsers,
          totalPosts,
          activePosts,
          totalReports,
          pendingReports,
          totalTransactions,
          totalRevenue: Number(totalRevenue._sum.totalPrice) || 0,
        },
        statistics: {
          newUsersLast7Days,
          newPostsLast7Days,
          transactionsLast7Days,
        },
        recent: {
          users: recentUsers,
          posts: recentPosts,
          pendingReports: pendingReportsList,
        },
      },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get dashboard data', error.message);
  }
});

// ============================================
// USER MANAGEMENT
// ============================================

// GET /api/admin/users - Get all users with filters
router.get('/users', async (req: AuthRequest, res: Response) => {
  try {
    const {
      search,
      campusId,
      isActive,
      page = 1,
      limit = 20,
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { fullName: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (campusId) {
      whereClause.campusId = campusId;
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive === 'true';
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        include: {
          campus: { select: { name: true, type: true } },
          _count: {
            select: {
              posts: true,
              buyerTransactions: true,
              sellerTransactions: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.user.count({ where: whereClause }),
    ]);

    sendResponse(res, {
      message: 'Users retrieved successfully',
      data: {
        users,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get users', error.message);
  }
});

// GET /api/admin/users/:id - Get user detail
router.get('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        campus: true,
        posts: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                likes: true,
                comments: true,
              },
            },
          },
        },
        buyerTransactions: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            seller: { select: { fullName: true, email: true } },
            post: { select: { title: true, images: true } },
          },
        },
        sellerTransactions: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            buyer: { select: { fullName: true, email: true } },
            post: { select: { title: true, images: true } },
          },
        },
        reviewsReceived: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            reviewer: { select: { fullName: true, avatar: true } },
          },
        },
      },
    });

    if (!user) {
      return sendError(res, 404, 'User not found');
    }

    sendResponse(res, {
      message: 'User retrieved successfully',
      data: user,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get user', error.message);
  }
});

// PATCH /api/admin/users/:id/toggle-status - Ban/Unban user
router.patch('/users/:id/toggle-status', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    const adminId = req.user!.id;

    if (typeof isActive !== 'boolean') {
      return sendError(res, 400, 'isActive must be a boolean');
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: { email: true, isActive: true },
    });

    if (!user) {
      return sendError(res, 404, 'User not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        email: true,
        fullName: true,
        isActive: true,
      },
    });

    // Log admin activity
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action: isActive ? 'USER_UNBAN' : 'USER_BAN',
        targetType: 'USER',
        targetId: id,
        details: {
          userEmail: user.email,
          previousStatus: user.isActive,
          newStatus: isActive,
        },
      },
    });

    // Notify the user about the ban/unban
    await prisma.notification.create({
      data: {
        userId: id,
        type: 'SYSTEM',
        title: isActive ? '🔓 Akun Aktif Kembali' : '🚫 Akun Ditangguhkan',
        message: isActive
          ? 'Akun Anda telah diaktifkan kembali oleh admin. Anda dapat menggunakan platform secara normal.'
          : 'Akun Anda telah ditangguhkan oleh admin karena pelanggaran kebijakan platform. Hubungi support untuk informasi lebih lanjut.',
        data: { action: isActive ? 'USER_UNBAN' : 'USER_BAN' },
      },
    });

    sendResponse(res, {
      message: `User ${isActive ? 'unbanned' : 'banned'} successfully`,
      data: updatedUser,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to update user status', error.message);
  }
});

// PATCH /api/admin/users/:id/verify - Verify/Unverify user
router.patch('/users/:id/verify', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isVerified, verifiedBadge } = req.body;
    const adminId = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id },
      select: { email: true, isVerified: true, verifiedBadge: true },
    });

    if (!user) {
      return sendError(res, 404, 'User not found');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        isVerified: isVerified !== undefined ? isVerified : user.isVerified,
        verifiedBadge: verifiedBadge || user.verifiedBadge,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        isVerified: true,
        verifiedBadge: true,
      },
    });

    // Log admin activity
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action: 'USER_VERIFY',
        targetType: 'USER',
        targetId: id,
        details: {
          userEmail: user.email,
          isVerified: updatedUser.isVerified,
          verifiedBadge: updatedUser.verifiedBadge,
        },
      },
    });

    // Notify the user about their verification status
    await prisma.notification.create({
      data: {
        userId: id,
        type: 'SYSTEM',
        title: updatedUser.isVerified ? '✅ Akun Terverifikasi' : '❌ Verifikasi Dicabut',
        message: updatedUser.isVerified
          ? `Selamat! Akun Anda telah berhasil diverifikasi oleh admin dengan badge "${updatedUser.verifiedBadge || 'student'}". Centang biru kini muncul di profil Anda.`
          : 'Status verifikasi akun Anda telah dicabut oleh admin. Hubungi support jika Anda merasa ini adalah kesalahan.',
        data: { action: 'USER_VERIFY', isVerified: updatedUser.isVerified, verifiedBadge: updatedUser.verifiedBadge },
      },
    });

    sendResponse(res, {
      message: 'User verification updated successfully',
      data: updatedUser,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to update user verification', error.message);
  }
});

// DELETE /api/admin/users/:id - Delete user (admin only)
router.delete('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const adminId = req.user!.id;

    const user = await prisma.user.findUnique({
      where: { id },
      select: { email: true, fullName: true },
    });

    if (!user) {
      return sendError(res, 404, 'User not found');
    }

    // Delete user (cascade will handle related records)
    await prisma.user.delete({
      where: { id },
    });

    // Log admin activity
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action: 'USER_DELETE',
        targetType: 'USER',
        targetId: id,
        details: {
          userEmail: user.email,
          userName: user.fullName,
        },
      },
    });

    sendResponse(res, {
      message: 'User deleted successfully',
      data: { id, email: user.email, fullName: user.fullName },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to delete user', error.message);
  }
});

// ============================================
// POST MODERATION
// ============================================

// GET /api/admin/posts - Get all posts with filters
router.get('/posts', async (req: AuthRequest, res: Response) => {
  try {
    const {
      search,
      type,
      category,
      status,
      campusId,
      page = 1,
      limit = 20,
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (type) {
      whereClause.type = type;
    }

    if (category) {
      whereClause.category = category;
    }

    if (status) {
      whereClause.status = status;
    }

    if (campusId) {
      whereClause.campusId = campusId;
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: whereClause,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              isVerified: true,
            },
          },
          campus: { select: { name: true } },
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.post.count({ where: whereClause }),
    ]);

    sendResponse(res, {
      message: 'Posts retrieved successfully',
      data: {
        posts,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get posts', error.message);
  }
});

// DELETE /api/admin/posts/:id - Delete post (moderation)
router.delete('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminId = req.user!.id;

    const post = await prisma.post.findUnique({
      where: { id },
      select: { title: true, userId: true },
    });

    if (!post) {
      return sendError(res, 404, 'Post not found');
    }

    await prisma.post.delete({
      where: { id },
    });

    // Log admin activity
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action: 'POST_DELETE',
        targetType: 'POST',
        targetId: id,
        details: {
          postTitle: post.title,
          reason: reason || 'Admin moderation',
        },
      },
    });

    // Create notification for post owner
    await prisma.notification.create({
      data: {
        userId: post.userId,
        type: 'SYSTEM',
        title: 'Post Removed',
        message: `Your post "${post.title}" has been removed by admin. Reason: ${reason || 'Violation of community guidelines'}`,
        data: { postId: id, reason },
      },
    });

    sendResponse(res, {
      message: 'Post deleted successfully',
      data: { id, title: post.title },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to delete post', error.message);
  }
});

// PATCH /api/admin/posts/:id/status - Update post status
router.patch('/posts/:id/status', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const adminId = req.user!.id;

    const validStatuses = ['ACTIVE', 'SOLD', 'INACTIVE', 'REPORTED', 'DELETED'];
    if (!validStatuses.includes(status)) {
      return sendError(res, 400, 'Invalid status');
    }

    const post = await prisma.post.findUnique({
      where: { id },
      select: { title: true, status: true, userId: true },
    });

    if (!post) {
      return sendError(res, 404, 'Post not found');
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: { status },
    });

    // Log admin activity
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action: 'POST_APPROVE',
        targetType: 'POST',
        targetId: id,
        details: {
          postTitle: post.title,
          previousStatus: post.status,
          newStatus: status,
        },
      },
    });

    // Notify the post owner about the status change
    const statusMessages: Record<string, { title: string; message: string }> = {
      ACTIVE: { title: '✅ Post Diaktifkan', message: `Post "${post.title}" Anda telah diaktifkan kembali oleh admin.` },
      SOLD: { title: '💰 Post Ditandai Terjual', message: `Post "${post.title}" Anda telah ditandai sebagai terjual oleh admin.` },
      INACTIVE: { title: '⏸️ Post Dinonaktifkan', message: `Post "${post.title}" Anda telah dinonaktifkan oleh admin untuk sementara waktu.` },
      REPORTED: { title: '⚠️ Post Dilaporkan', message: `Post "${post.title}" Anda sedang dalam peninjauan admin karena adanya laporan dari pengguna lain.` },
      DELETED: { title: '🗑️ Post Dihapus', message: `Post "${post.title}" Anda telah dihapus oleh admin karena melanggar kebijakan platform.` },
    };
    const notifContent = statusMessages[status];
    if (notifContent) {
      await prisma.notification.create({
        data: {
          userId: post.userId,
          type: 'SYSTEM',
          title: notifContent.title,
          message: notifContent.message,
          data: { action: 'POST_STATUS_CHANGE', postId: id, newStatus: status },
        },
      });
    }

    sendResponse(res, {
      message: 'Post status updated successfully',
      data: updatedPost,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to update post status', error.message);
  }
});

// ============================================
// REPORT MANAGEMENT
// ============================================

// GET /api/admin/reports - Get all reports
router.get('/reports', async (req: AuthRequest, res: Response) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const whereClause: any = {};
    if (status) {
      whereClause.status = status;
    }

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where: whereClause,
        include: {
          reporter: {
            select: {
              id: true,
              fullName: true,
              email: true,
            },
          },
          post: {
            select: {
              id: true,
              title: true,
              type: true,
              status: true,
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.report.count({ where: whereClause }),
    ]);

    sendResponse(res, {
      message: 'Reports retrieved successfully',
      data: {
        reports,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get reports', error.message);
  }
});

// GET /api/admin/reports/:id - Get report detail
router.get('/reports/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        reporter: {
          select: {
            id: true,
            fullName: true,
            email: true,
            avatar: true,
          },
        },
        post: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!report) {
      return sendError(res, 404, 'Report not found');
    }

    sendResponse(res, {
      message: 'Report retrieved successfully',
      data: report,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get report', error.message);
  }
});

// PATCH /api/admin/reports/:id/resolve - Resolve report
router.patch('/reports/:id/resolve', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, resolution } = req.body;
    const adminId = req.user!.id;

    const validStatuses = ['RESOLVED', 'REJECTED'];
    if (!validStatuses.includes(status)) {
      return sendError(res, 400, 'Invalid status');
    }

    const report = await prisma.report.findUnique({
      where: { id },
      select: { postId: true, status: true },
    });

    if (!report) {
      return sendError(res, 404, 'Report not found');
    }

    const updatedReport = await prisma.report.update({
      where: { id },
      data: {
        status,
        resolvedBy: adminId,
        resolvedAt: new Date(),
        description: resolution || undefined,
      },
    });

    // Log admin activity
    await prisma.adminActivityLog.create({
      data: {
        adminId,
        action: status === 'RESOLVED' ? 'REPORT_RESOLVE' : 'REPORT_REJECT',
        targetType: 'REPORT',
        targetId: id,
        details: {
          previousStatus: report.status,
          newStatus: status,
          resolution,
        },
      },
    });

    // If resolved and post exists, optionally mark post as reported
    if (status === 'RESOLVED' && report.postId) {
      const post = await prisma.post.update({
        where: { id: report.postId },
        data: { status: 'REPORTED' },
        select: { userId: true, title: true },
      }).catch(() => null);

      // Notify the post owner if post exists
      if (post) {
        await prisma.notification.create({
          data: {
            userId: post.userId,
            type: 'SYSTEM',
            title: '⚠️ Laporan Pada Post Anda Ditindaklanjuti',
            message: `Ada laporan yang diterima pada post "${post.title}" dan telah diverifikasi oleh admin. Post Anda sedang dalam peninjauan.${resolution ? ` Keterangan: ${resolution}` : ''}`,
            data: { action: 'REPORT_RESOLVED', postId: report.postId },
          },
        });
      }
    }

    // Also notify the reporter about the outcome
    const reportWithReporter = await prisma.report.findUnique({
      where: { id },
      select: { reporterId: true },
    });
    if (reportWithReporter) {
      await prisma.notification.create({
        data: {
          userId: reportWithReporter.reporterId,
          type: 'SYSTEM',
          title: status === 'RESOLVED' ? '✅ Laporan Anda Diterima' : '❌ Laporan Anda Ditolak',
          message: status === 'RESOLVED'
            ? `Laporan yang Anda kirimkan telah ditinjau dan diterima oleh admin. Terima kasih telah membantu menjaga keamanan platform.`
            : `Laporan yang Anda kirimkan telah ditinjau dan tidak dapat diproses lebih lanjut.${resolution ? ` Keterangan: ${resolution}` : ''}`,
          data: { action: 'REPORT_OUTCOME', reportId: id, status },
        },
      });
    }

    sendResponse(res, {
      message: `Report ${status.toLowerCase()} successfully`,
      data: updatedReport,
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to resolve report', error.message);
  }
});

// ============================================
// ACTIVITY LOGS
// ============================================

// GET /api/admin/activity-logs - Get admin activity logs
router.get('/activity-logs', async (req: AuthRequest, res: Response) => {
  try {
    const { adminId, action, page = 1, limit = 50 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    const whereClause: any = {};
    if (adminId) {
      whereClause.adminId = adminId;
    }
    if (action) {
      whereClause.action = action;
    }

    const [logs, total] = await Promise.all([
      prisma.adminActivityLog.findMany({
        where: whereClause,

        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.adminActivityLog.count({ where: whereClause }),
    ]);

    sendResponse(res, {
      message: 'Activity logs retrieved successfully',
      data: {
        logs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error: any) {
    sendError(res, 500, 'Failed to get activity logs', error.message);
  }
});

export default router;

import api from './api';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  campus: {
    id: string;
    name: string;
    type: string;
  };
  isVerified: boolean;
  verifiedBadge?: string;
  rating: number;
  totalReviews: number;
  totalSales: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  campusId: string;
  phone?: string;
}

export const authApi = {
  login: async (data: LoginData) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterData) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  setToken: (token: string) => {
    localStorage.setItem('token', token);
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};

export const userApi = {
  getProfile: async (userId: string) => {
    const response = await api.get(`/user/${userId}`);
    return response.data;
  },

  updateProfile: async (data: Partial<User>) => {
    const response = await api.patch('/user/profile', data);
    return response.data;
  },

  toggleSeller: async () => {
    const response = await api.post('/user/toggle-seller');
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.post('/user/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  getMyPosts: async (params?: {
    status?: string;
    type?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/posts/my/posts', { params });
    return response.data;
  },
};

export const campusApi = {
  getAll: async (params?: {
    type?: string;
    province?: string;
    search?: string;
    limit?: number;
  }) => {
    const response = await api.get('/campus', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/campus/${id}`);
    return response.data;
  },

  getStats: async (id: string) => {
    const response = await api.get(`/campus/${id}/stats`);
    return response.data;
  },
};

export const postApi = {
  getFeed: async (params?: {
    campusId?: string;
    type?: string;
    category?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    condition?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
  }) => {
    const response = await api.get('/posts', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  create: async (data: {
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
  }) => {
    const response = await api.post('/posts', data);
    return response.data;
  },

  update: async (id: string, data: Partial<any>) => {
    const response = await api.patch(`/posts/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },
};

export const interactionApi = {
  like: async (postId: string) => {
    const response = await api.post(`/interactions/${postId}/like`);
    return response.data;
  },

  comment: async (postId: string, content: string, parentId?: string) => {
    const response = await api.post(`/interactions/${postId}/comment`, {
      content,
      parentId,
    });
    return response.data;
  },

  getComments: async (postId: string) => {
    const response = await api.get(`/interactions/${postId}/comments`);
    return response.data;
  },

  deleteComment: async (commentId: string) => {
    const response = await api.delete(`/interactions/comment/${commentId}`);
    return response.data;
  },

  save: async (postId: string) => {
    const response = await api.post(`/interactions/${postId}/save`);
    return response.data;
  },

  getSaved: async (params?: { page?: number; limit?: number }) => {
    const response = await api.get('/interactions/saved', { params });
    return response.data;
  },

  report: async (postId: string, reason: string, description?: string) => {
    const response = await api.post(`/interactions/${postId}/report`, {
      reason,
      description,
    });
    return response.data;
  },
};

export const chatApi = {
  createRoom: async (participantId: string, postId?: string) => {
    const response = await api.post('/chat/create', { participantId, postId });
    return response.data;
  },

  getRooms: async () => {
    const response = await api.get('/chat/rooms');
    return response.data;
  },

  getRoom: async (roomId: string) => {
    const response = await api.get(`/chat/rooms/${roomId}`);
    return response.data;
  },

  getMessages: async (roomId: string, params?: { page?: number; limit?: number }) => {
    const response = await api.get(`/chat/rooms/${roomId}/messages`, { params });
    return response.data;
  },

  getPinnedMessages: async (roomId: string) => {
    const response = await api.get(`/chat/rooms/${roomId}/pinned`);
    return response.data;
  },

  sendMessage: async (
    roomId: string,
    content: string,
    type?: string,
    mediaUrl?: string,
    mediaType?: string,
    replyToId?: string
  ) => {
    const response = await api.post(`/chat/rooms/${roomId}/messages`, {
      content,
      type,
      mediaUrl,
      mediaType,
      replyToId,
    });
    return response.data;
  },

  markAsRead: async (roomId: string) => {
    const response = await api.post(`/chat/rooms/${roomId}/read`);
    return response.data;
  },

  deleteMessage: async (messageId: string) => {
    const response = await api.delete(`/chat/messages/${messageId}`);
    return response.data;
  },

  pinMessage: async (_roomId: string, messageId: string) => {
    const response = await api.patch(`/chat/messages/${messageId}/pin`);
    return response.data;
  },
};

export const notificationApi = {
  getAll: async (params?: { page?: number; limit?: number; unreadOnly?: boolean }) => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  markAsRead: async (notificationId: string) => {
    const response = await api.patch(`/notifications/${notificationId}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.post('/notifications/read-all');
    return response.data;
  },

  delete: async (notificationId: string) => {
    const response = await api.delete(`/notifications/${notificationId}`);
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/notifications/unread/count');
    return response.data;
  },
};

export const flashSaleApi = {
  getAll: async () => {
    const response = await api.get('/flash-sales');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/flash-sales/${id}`);
    return response.data;
  },

  create: async (data: {
    postId: string;
    discountPercent: number;
    startTime: string;
    endTime: string;
    maxQuantity: number;
  }) => {
    const response = await api.post('/flash-sales', data);
    return response.data;
  },

  participate: async (id: string, quantity: number) => {
    const response = await api.post(`/flash-sales/${id}/participate`, { quantity });
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/flash-sales/${id}`);
    return response.data;
  },
};

export const trendingApi = {
  getTrending: async (params?: { campusId?: string; limit?: number }) => {
    const response = await api.get('/trending/trending', { params });
    return response.data;
  },

  getWantedHighDemand: async (params?: { campusId?: string; limit?: number }) => {
    const response = await api.get('/trending/wanted/high-demand', { params });
    return response.data;
  },

  getSimilarWanted: async (postId: string, params?: { limit?: number }) => {
    const response = await api.get(`/trending/wanted/similar/${postId}`, { params });
    return response.data;
  },

  trackSearch: async (term: string, campusId?: string, category?: string) => {
    const response = await api.post('/trending/track-search', { term, campusId, category });
    return response.data;
  },

  getTrendingSearches: async (params?: { campusId?: string; limit?: number }) => {
    const response = await api.get('/trending/searches', { params });
    return response.data;
  },
};

export const reviewApi = {
  create: async (data: {
    transactionId: string;
    rating: number;
    comment?: string;
  }) => {
    const response = await api.post('/reviews', data);
    return response.data;
  },

  getUserReviews: async (userId: string, params?: { page?: number; limit?: number; rating?: number }) => {
    const response = await api.get(`/reviews/user/${userId}`, { params });
    return response.data;
  },

  getUserStats: async (userId: string) => {
    const response = await api.get(`/reviews/user/${userId}/stats`);
    return response.data;
  },

  markHelpful: async (reviewId: string) => {
    const response = await api.post(`/reviews/${reviewId}/helpful`);
    return response.data;
  },

  update: async (reviewId: string, data: { rating?: number; comment?: string }) => {
    const response = await api.patch(`/reviews/${reviewId}`, data);
    return response.data;
  },

  delete: async (reviewId: string) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },
};

export interface Transaction {
  id: string;
  buyerId: string;
  sellerId: string;
  postId: string;
  price: number;
  quantity: number;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';
  paymentMethod?: string;
  shippingAddress?: string;
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  buyer: {
    id: string;
    fullName: string;
    avatar?: string;
    email: string;
    isVerified: boolean;
    verifiedBadge?: string;
  };
  seller: {
    id: string;
    fullName: string;
    avatar?: string;
    email: string;
    isVerified: boolean;
    verifiedBadge?: string;
  };
  post: {
    id: string;
    title: string;
    type: string;
    images: string[];
    price?: number;
    category: string;
  };
  review?: {
    id: string;
    rating: number;
    comment?: string;
  };
}

export const transactionApi = {
  getMyTransactions: async (params?: {
    role?: 'buyer' | 'seller';
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/transactions/my', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/transactions/${id}`);
    return response.data;
  },

  create: async (data: {
    postId: string;
    quantity?: number;
    shippingAddress?: string;
    notes?: string;
  }) => {
    const response = await api.post('/transactions', data);
    return response.data;
  },

  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/transactions/${id}/status`, { status });
    return response.data;
  },

  update: async (id: string, data: {
    shippingAddress?: string;
    trackingNumber?: string;
    notes?: string;
    paymentMethod?: string;
  }) => {
    const response = await api.patch(`/transactions/${id}`, data);
    return response.data;
  },

  cancel: async (id: string) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
  },

  getReviewStatus: async (id: string) => {
    const response = await api.get(`/transactions/${id}/review-status`);
    return response.data;
  },
};

export const adminApi = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  getUsers: async (params?: {
    search?: string;
    campusId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  getUser: async (id: string) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  toggleUserStatus: async (id: string, isActive: boolean) => {
    const response = await api.patch(`/admin/users/${id}/toggle-status`, { isActive });
    return response.data;
  },

  verifyUser: async (id: string, isVerified: boolean, verifiedBadge?: string) => {
    const response = await api.patch(`/admin/users/${id}/verify`, { isVerified, verifiedBadge });
    return response.data;
  },

  deleteUser: async (id: string) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  getPosts: async (params?: {
    search?: string;
    type?: string;
    category?: string;
    status?: string;
    campusId?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/admin/posts', { params });
    return response.data;
  },

  deletePost: async (id: string, reason?: string) => {
    const response = await api.delete(`/admin/posts/${id}`, { data: { reason } });
    return response.data;
  },

  updatePostStatus: async (id: string, status: string) => {
    const response = await api.patch(`/admin/posts/${id}/status`, { status });
    return response.data;
  },

  getReports: async (params?: {
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/admin/reports', { params });
    return response.data;
  },

  getReport: async (id: string) => {
    const response = await api.get(`/admin/reports/${id}`);
    return response.data;
  },

  resolveReport: async (id: string, status: 'RESOLVED' | 'REJECTED', resolution?: string) => {
    const response = await api.patch(`/admin/reports/${id}/resolve`, { status, resolution });
    return response.data;
  },

  getActivityLogs: async (params?: {
    adminId?: string;
    action?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/admin/activity-logs', { params });
    return response.data;
  },
};

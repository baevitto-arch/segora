import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { postApi, interactionApi, transactionApi, chatApi } from '../services';
import { useAuthStore } from '../stores/authStore';
import { formatRupiah, formatRelativeTime } from '../utils';
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Flag,
  MapPin,
  BadgeCheck,
  Send,
  ShoppingCart,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore((state: any) => state);
  const [commentText, setCommentText] = useState('');

  const { data: postData, isLoading, refetch } = useQuery({
    queryKey: ['post', id],
    queryFn: () => postApi.getById(id!),
    enabled: !!id,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['comments', id],
    queryFn: () => interactionApi.getComments(id!),
    enabled: !!id,
  });

  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: (postId: string) => interactionApi.like(postId),
    onSuccess: () => {
      refetch();
    },
  });

  const saveMutation = useMutation({
    mutationFn: (postId: string) => interactionApi.save(postId),
    onSuccess: () => {
      toast.success('Post saved');
    },
  });

  const commentMutation = useMutation({
    mutationFn: ({ postId, content }: { postId: string; content: string }) =>
      interactionApi.comment(postId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      setCommentText('');
      toast.success('Comment added');
    },
  });

  const createChatMutation = useMutation({
    mutationFn: (participantId: string) => chatApi.createRoom(participantId, post?.id),
    onSuccess: (data) => {
      navigate(`/chat/${data.data.id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to open chat');
    },
  });

  const createTransactionMutation = useMutation({
    mutationFn: (postId: string) =>
      transactionApi.create({ postId, quantity: 1 }),
    onSuccess: (data) => {
      toast.success('Transaction created successfully!');
      navigate(`/transactions/${data.data.id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create transaction');
    },
  });

  const handleBuy = () => {
    if (!post) return;
    if (!user) {
      toast.error('Please login to make a purchase');
      return;
    }
    if (post.userId === user.id) {
      toast.error('You cannot buy your own post');
      return;
    }
    createTransactionMutation.mutate(post.id);
  };

  const post = postData?.data;
  const comments = commentsData?.data || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <p className="text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Post not found
          </h1>
          <button onClick={() => navigate('/')} className="btn-primary">
            Back to Feed
          </button>
        </div>
      </div>
    );
  }

  const isLiked = post.likes?.some((like: any) => like.userId === user?.id);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-8">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-16 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-primary-600"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => saveMutation.mutate(post.id)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
            >
              <Bookmark className="w-5 h-5" />
            </button>
            <button
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
              onClick={() => toast.error('Report feature coming soon')}
            >
              <Flag className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Images */}
          <div className="space-y-2">
            <div className="card aspect-square bg-gray-200 dark:bg-gray-700 overflow-hidden">
              {post.images && post.images.length > 0 ? (
                <img
                  src={post.images[0]}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <span className="text-6xl">📷</span>
                </div>
              )}
            </div>
            {post.images && post.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {post.images.slice(1, 5).map((img: string, idx: number) => (
                  <div
                    key={idx}
                    className="aspect-square card bg-gray-200 dark:bg-gray-700 overflow-hidden"
                  >
                    <img src={img} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${post.type === 'JUAL'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    }`}
                >
                  {post.type === 'JUAL' ? 'DIJUAL' : 'DICARI'}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {post.category}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {post.title}
              </h1>

              {post.price && (
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-3xl font-bold text-primary-600">
                    {formatRupiah(post.price)}
                  </span>
                  {post.originalPrice && post.originalPrice > post.price && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatRupiah(post.originalPrice)}
                    </span>
                  )}
                  {post.isNegotiable && (
                    <span className="text-sm text-green-600 dark:text-green-400">
                      (Nego)
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Seller Info */}
            <div className="card p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center overflow-hidden">
                  {post.user.avatar ? (
                    <img
                      src={post.user.avatar}
                      alt={post.user.fullName}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg">{post.user.fullName[0]}</span>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {post.user.fullName}
                    </h3>
                    {post.user.isVerified && (
                      <BadgeCheck className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    ⭐ {post.user.rating.toFixed(1)} ({post.user.totalReviews} reviews)
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                <MapPin className="w-4 h-4" />
                {post.location || post.campus.name}
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleBuy}
                  disabled={createTransactionMutation.isPending || post.userId === user?.id}
                  className="btn-secondary w-full text-center flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {post.userId === user?.id
                    ? 'Produk Anda'
                    : post.type === 'JUAL' ? 'Beli Sekarang' : 'Tawarkan Barang'}
                </button>
                <button
                  onClick={() => {
                    if (!user) {
                      toast.error('Please login to chat');
                      return;
                    }
                    if (post.userId === user.id) {
                      toast.error('You cannot chat with yourself');
                      return;
                    }
                    createChatMutation.mutate(post.user.id);
                  }}
                  disabled={createChatMutation.isPending || post.userId === user?.id}
                  className="btn-primary w-full text-center block disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createChatMutation.isPending
                    ? 'Membuka Chat...'
                    : post.type === 'JUAL' ? 'Hubungi Penjual' : 'Hubungi Pembeli'}
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
              <button
                onClick={() => likeMutation.mutate(post.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isLiked
                  ? 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400'
                  : 'bg-gray-100 dark:bg-gray-800'
                  }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                {post._count.likes}
              </button>
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <MessageCircle className="w-5 h-5" />
                {post._count.comments}
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <Share2 className="w-5 h-5" />
                Share
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="card mt-6 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Description
          </h2>
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
            {post.description}
          </p>

          {post.condition && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <span className="font-medium">Condition:</span> {post.condition}
              </p>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
            Posted {formatRelativeTime(post.createdAt)}
          </div>
        </div>

        {/* Comments */}
        <div className="card mt-6 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Comments ({comments.length})
          </h2>

          {/* Comment Input */}
          {user ? (
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="input-field flex-1"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && commentText.trim()) {
                    commentMutation.mutate({ postId: post.id, content: commentText });
                  }
                }}
              />
              <button
                onClick={() => {
                  if (commentText.trim()) {
                    commentMutation.mutate({ postId: post.id, content: commentText });
                  }
                }}
                disabled={!commentText.trim()}
                className="btn-primary flex items-center gap-2 disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="mb-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-center">
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Login
              </Link>{' '}
              to comment
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <p className="text-center text-gray-600 dark:text-gray-400 py-4">
                No comments yet. Be the first!
              </p>
            ) : (
              comments.map((comment: any) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center flex-shrink-0">
                    {comment.user.avatar ? (
                      <img
                        src={comment.user.avatar}
                        alt={comment.user.fullName}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <span className="text-sm">{comment.user.fullName[0]}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {comment.user.fullName}
                      </span>
                      {comment.user.isVerified && (
                        <BadgeCheck className="w-4 h-4 text-blue-500" />
                      )}
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

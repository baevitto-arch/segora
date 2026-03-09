import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { userApi, reviewApi } from '../services';
import { useAuthStore } from '../stores/authStore';
import { Star, User, BadgeCheck, ThumbsUp, Edit2, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '../utils';
import toast from 'react-hot-toast';

export default function ReviewsPage() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuthStore((state: any) => state);
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'seller' | 'buyer'>('seller');

  const { data: userData } = useQuery({
    queryKey: ['userProfile', userId],
    queryFn: () => userApi.getProfile(userId!),
    enabled: !!userId,
  });

  const { data: statsData } = useQuery({
    queryKey: ['reviewStats', userId],
    queryFn: () => reviewApi.getUserStats(userId!),
    enabled: !!userId,
  });

  const { data: reviewsData, refetch } = useQuery({
    queryKey: ['userReviews', userId, filterRating, activeTab],
    queryFn: () => reviewApi.getUserReviews(userId!, { rating: filterRating || undefined }),
    enabled: !!userId,
  });

  const userProfile = userData?.data;
  const stats = statsData?.data;
  const reviews = reviewsData?.data || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* User Profile Header */}
        {userProfile && (
          <div className="card p-6 mb-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center overflow-hidden">
                {userProfile.avatar ? (
                  <img
                    src={userProfile.avatar}
                    alt={userProfile.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-gray-400" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {userProfile.fullName}
                  </h1>
                  {userProfile.isVerified && (
                    <BadgeCheck className="w-6 h-6 text-blue-500" />
                  )}
                </div>
                <p className="text-gray-600 dark:text-gray-400">{userProfile.campus.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      {stats?.averageRating.toFixed(1) || userProfile.rating.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-gray-600 dark:text-gray-400">
                    ({stats?.totalReviews || userProfile.totalReviews} reviews)
                  </span>
                </div>
              </div>
            </div>

            {/* Rating Breakdown */}
            {stats && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = stats.ratingBreakdown[rating as keyof typeof stats.ratingBreakdown];
                    const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
                    return (
                      <div key={rating} className="flex items-center gap-2">
                        <button
                          onClick={() => setFilterRating(filterRating === rating ? null : rating)}
                          className={`text-sm font-medium w-8 ${filterRating === rating
                              ? 'text-primary-600'
                              : 'text-gray-600 dark:text-gray-400'
                            }`}
                        >
                          {rating} ⭐
                        </button>
                        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-400 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400 w-8 text-right">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tabs Role */}
        <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('seller')}
            className={`pb-4 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'seller'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
          >
            Ulasan sebagai Penjual
          </button>
          <button
            onClick={() => setActiveTab('buyer')}
            className={`pb-4 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'buyer'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
          >
            Ulasan sebagai Pembeli
          </button>
        </div>

        {/* Reviews List */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Reviews ({activeTab === 'seller' ? reviews.length : 0})
          </h2>
          {filterRating && (
            <button
              onClick={() => setFilterRating(null)}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Clear filter
            </button>
          )}
        </div>

        {activeTab === 'buyer' || reviews.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⭐</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Belum ada reviews
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {userProfile?.fullName} belum menerima review sebagai {activeTab === 'seller' ? 'penjual' : 'pembeli'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <ReviewCard
                key={review.id}
                review={review}
                currentUserId={user?.id}
                onRefetch={refetch}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewCard({
  review,
  currentUserId,
  onRefetch,
}: {
  review: any;
  currentUserId?: string;
  onRefetch: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [comment, setComment] = useState(review.comment || '');

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reviewApi.delete(id),
    onSuccess: () => {
      toast.success('Review deleted');
      onRefetch();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => reviewApi.update(id, data),
    onSuccess: () => {
      toast.success('Review updated');
      setIsEditing(false);
      onRefetch();
    },
  });

  const helpfulMutation = useMutation({
    mutationFn: (id: string) => reviewApi.markHelpful(id),
    onSuccess: () => {
      toast.success('Marked as helpful');
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      id: review.id,
      data: { comment },
    });
  };

  return (
    <div className="card p-6">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center overflow-hidden">
          {review.reviewer.avatar ? (
            <img
              src={review.reviewer.avatar}
              alt={review.reviewer.fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-6 h-6 text-gray-400" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {review.reviewer.fullName}
              </h3>
              {review.reviewer.isVerified && (
                <BadgeCheck className="w-4 h-4 text-blue-500" />
              )}
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {formatRelativeTime(review.createdAt)}
            </span>
          </div>

          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-5 h-5 ${star <= review.rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300 dark:text-gray-600'
                  }`}
              />
            ))}
          </div>

          {isEditing ? (
            <div className="space-y-3">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="input-field min-h-[100px]"
                placeholder="Write your review..."
              />
              <div className="flex gap-2">
                <button onClick={handleSave} className="btn-primary">
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              {review.comment || 'No comment'}
            </p>
          )}

          <div className="flex items-center gap-4">
            <button
              onClick={() => helpfulMutation.mutate(review.id)}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600"
            >
              <ThumbsUp className="w-4 h-4" />
              Helpful ({review.helpful})
            </button>

            {currentUserId === review.reviewer.id && !isEditing && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => deleteMutation.mutate(review.id)}
                  className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

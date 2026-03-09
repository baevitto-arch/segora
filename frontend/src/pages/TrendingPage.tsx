import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { postApi } from '../services';
import { useAuthStore } from '../stores/authStore';
import { formatRupiah, formatRelativeTime } from '../utils';
import { Heart, MessageCircle, MapPin, BadgeCheck, TrendingUp, Flame, Search } from 'lucide-react';

interface Post {
  id: string;
  type: 'JUAL' | 'CARI';
  title: string;
  price: number | null;
  images: string[];
  category: string;
  location: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    avatar: string | null;
    isVerified: boolean;
  };
  campus: {
    id: string;
    name: string;
  };
  _count: {
    likes: number;
    comments: number;
  };
  trendingScore?: number;
  demandScore?: number;
}

export default function TrendingPage() {
  const { user } = useAuthStore((state: any) => state);
  const [activeTab, setActiveTab] = useState<'trending' | 'wanted'>('trending');

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ['trendingPosts', user?.campusId],
    queryFn: () => postApi.getFeed({ campusId: user?.campusId, limit: 20 }),
    enabled: activeTab === 'trending',
  });

  const { data: wantedData, isLoading: wantedLoading } = useQuery({
    queryKey: ['wantedHighDemand', user?.campusId],
    queryFn: () => postApi.getFeed({ campusId: user?.campusId, type: 'CARI', limit: 20 }),
    enabled: activeTab === 'wanted',
  });

  const posts: Post[] = activeTab === 'trending' 
    ? trendingData?.data || [] 
    : wantedData?.data || [];

  const isLoading = activeTab === 'trending' ? trendingLoading : wantedLoading;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            {activeTab === 'trending' ? (
              <Flame className="w-8 h-8 text-orange-500" />
            ) : (
              <Search className="w-8 h-8 text-blue-500" />
            )}
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {activeTab === 'trending' ? '🔥 Lagi Trending' : '🔍 Lagi Dicari'}
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            {activeTab === 'trending'
              ? 'Postingan paling populer minggu ini'
              : 'Barang yang paling banyak dicari di kampusmu'}
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setActiveTab('trending')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'trending'
                ? 'bg-orange-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            Trending
          </button>
          <button
            onClick={() => setActiveTab('wanted')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'wanted'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            <Search className="w-5 h-5" />
            Lagi Dicari
          </button>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-gray-200 dark:bg-gray-700" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">
              {activeTab === 'trending' ? '📦' : '🔍'}
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Belum ada postingan
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {activeTab === 'trending'
                ? 'Belum ada postingan trending minggu ini'
                : 'Belum ada yang mencari barang'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {posts.map((post, index) => (
              <TrendingCard key={post.id} post={post} rank={index + 1} tab={activeTab} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TrendingCard({ post, rank, tab }: { post: Post; rank: number; tab: string }) {
  return (
    <Link to={`/post/${post.id}`} className="card hover:shadow-lg transition-shadow">
      {/* Rank Badge */}
      <div className="absolute top-2 left-2 z-10">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
            rank === 1
              ? 'bg-yellow-500 text-white'
              : rank === 2
              ? 'bg-gray-400 text-white'
              : rank === 3
              ? 'bg-orange-600 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          {rank}
        </div>
      </div>

      {/* Image */}
      <div className="relative h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden rounded-t-xl">
        {post.images && post.images.length > 0 ? (
          <img
            src={post.images[0]}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <span className="text-4xl">📷</span>
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-2 right-2">
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              post.type === 'JUAL'
                ? 'bg-green-500 text-white'
                : 'bg-blue-500 text-white'
            }`}
          >
            {post.type === 'JUAL' ? 'DIJUAL' : 'DICARI'}
          </span>
        </div>

        {/* Score Badge */}
        {tab === 'trending' && post.trendingScore && (
          <div className="absolute bottom-2 left-2">
            <span className="bg-orange-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
              <Flame className="w-3 h-3" />
              {post.trendingScore}
            </span>
          </div>
        )}

        {tab === 'wanted' && post.demandScore && (
          <div className="absolute bottom-2 left-2">
            <span className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {post.demandScore}
            </span>
          </div>
        )}

        {/* Price */}
        {post.price && post.type === 'JUAL' && (
          <div className="absolute bottom-2 right-2">
            <span className="bg-black/70 text-white px-2 py-1 rounded text-sm font-medium">
              {formatRupiah(post.price)}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
          {post.title}
        </h3>

        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
          <MapPin className="w-4 h-4" />
          <span className="truncate">{post.campus.name}</span>
        </div>

        {/* User Info */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center overflow-hidden">
            {post.user.avatar ? (
              <img src={post.user.avatar} alt={post.user.fullName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs">{post.user.fullName[0]}</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-sm">
            <span className="text-gray-700 dark:text-gray-300 truncate">
              {post.user.fullName}
            </span>
            {post.user.isVerified && (
              <BadgeCheck className="w-4 h-4 text-blue-500" />
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Heart className="w-4 h-4" />
              {post._count.likes}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              {post._count.comments}
            </span>
          </div>
          <span className="text-xs">{formatRelativeTime(post.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

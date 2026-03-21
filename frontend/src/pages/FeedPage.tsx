import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { postApi, campusApi, userApi } from '../services';
import { useAuthStore } from '../stores/authStore';
import { formatRupiah, formatRelativeTime } from '../utils';
import { Heart, MessageCircle, MapPin, BadgeCheck, Search, Flame, Loader2 } from 'lucide-react';

interface Post {
  id: string;
  type: 'JUAL' | 'CARI';
  title: string;
  description: string;
  price: number | null;
  originalPrice: number | null;
  images: string[];
  category: string;
  location: string | null;
  isNegotiable: boolean;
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
}

export default function FeedPage() {
  const { user, updateUser } = useAuthStore((state: any) => state);
  const [isUpdatingCampus, setIsUpdatingCampus] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    search: '',
    sortBy: 'newest',
    campusId: user?.campusId || '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['posts', filters],
    queryFn: () => postApi.getFeed(filters),
  });

  const { data: campusesData } = useQuery({
    queryKey: ['campuses'],
    queryFn: () => campusApi.getAll({ limit: 100 }),
    enabled: !user || user.isAdmin, // Fetch if not logged in OR if admin
  });

  const handleCampusChange = async (campusId: string) => {
    if (user?.isAdmin) {
      setIsUpdatingCampus(true);
      try {
        const response = await userApi.updateProfile({ campusId });
        updateUser(response.data);
        setFilters((prev) => ({ ...prev, campusId }));
        toast.success(`Berhasil pindah ke ${response.data.campus.name}`);
      } catch (error: any) {
        toast.error('Gagal mengganti kampus');
      } finally {
        setIsUpdatingCampus(false);
      }
    } else {
      setFilters((prev) => ({ ...prev, campusId }));
    }
  };

  const posts: Post[] = data?.data || [];
  const meta = data?.meta;

  const categories = [
    'Elektronik',
    'Buku & Materi Kuliah',
    'Fashion',
    'Kendaraan',
    'Makanan & Minuman',
    'Jasa',
    'Lainnya',
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-8">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center justify-between md:hidden">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">Feed Kampus</h1>
              <Link
                to="/trending"
                className="flex items-center gap-1 text-sm font-medium text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded-full"
              >
                <Flame className="w-4 h-4" />
                Trending
              </Link>
            </div>
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Cari barang..."
                className="input-field pl-10"
              />
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="input-field whitespace-nowrap"
              >
                <option value="">Semua Tipe</option>
                <option value="JUAL">Dijual</option>
                <option value="CARI">Dicari</option>
              </select>

              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="input-field whitespace-nowrap"
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                className="input-field whitespace-nowrap"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="price_low">Harga Terendah</option>
                <option value="price_high">Harga Tertinggi</option>
                <option value="popular">Paling Populer</option>
              </select>
            </div>
          </div>

          {/* Campus Filter (For Guests and Admins) */}
          {(!user || user.isAdmin) && (
            <div className="mt-4 flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider ml-1">
                {user?.isAdmin ? '📍 Ganti Lokasi Kampus (Admin)' : '📍 Pilih Filter Kampus'}
              </label>
              <div className="relative">
                <select
                  value={filters.campusId}
                  onChange={(e) => handleCampusChange(e.target.value)}
                  disabled={isUpdatingCampus}
                  className="input-field appearance-none"
                >
                  <option value="">Semua Kampus</option>
                  {campusesData?.data?.map((campus: any) => (
                    <option key={campus.id} value={campus.id}>
                      {campus.name}
                    </option>
                  ))}
                </select>
                {isUpdatingCampus && (
                  <div className="absolute right-10 top-1/2 -translate-y-1/2">
                    <Loader2 className="w-5 h-5 text-primary-600 animate-spin" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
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
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Belum ada postingan
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Jadilah yang pertama membuat postingan!
            </p>
            <Link to="/create-post" className="btn-primary">
              Buat Postingan
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex justify-between items-center">
              <p className="text-gray-600 dark:text-gray-400">
                Menampilkan {posts.length} dari {meta?.total || 0} postingan
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                <button
                  onClick={() => { }}
                  disabled={!meta.page || meta.page <= 1}
                  className="btn-outline px-4 py-2 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-gray-600 dark:text-gray-400">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  onClick={() => { }}
                  disabled={!meta.page || meta.page >= meta.totalPages}
                  className="btn-outline px-4 py-2 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <Link to={`/post/${post.id}`} className="card hover:shadow-lg transition-shadow">
      {/* Image */}
      <div className="relative h-48 bg-gray-200 dark:bg-gray-700 overflow-hidden">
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
            <span className="text-4xl">📷</span>
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-2 left-2">
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${post.type === 'JUAL'
              ? 'bg-green-500 text-white'
              : 'bg-blue-500 text-white'
              }`}
          >
            {post.type === 'JUAL' ? 'DIJUAL' : 'DICARI'}
          </span>
        </div>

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
              <img src={post.user.avatar} alt={post.user.fullName} loading="lazy" decoding="async" className="w-full h-full object-cover" />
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

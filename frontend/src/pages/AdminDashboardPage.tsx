import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Package,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  CheckCircle,
  Clock,
  Shield,
  Eye,
} from 'lucide-react';
import { formatRupiah } from '../utils';

interface DashboardData {
  overview: {
    totalUsers: number;
    activeUsers: number;
    totalPosts: number;
    activePosts: number;
    totalReports: number;
    pendingReports: number;
    totalTransactions: number;
    totalRevenue: number;
  };
  statistics: {
    newUsersLast7Days: number;
    newPostsLast7Days: number;
    transactionsLast7Days: number;
  };
  recent: {
    users: any[];
    posts: any[];
    pendingReports: any[];
  };
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery<{ data: DashboardData }>({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const baseUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${baseUrl}/admin/dashboard`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error('Admin access required');
        }
        throw new Error('Failed to fetch dashboard');
      }
      return response.json();
    },
    retry: false,
  });

  const dashboard = data?.data;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Failed to load dashboard
          </h2>
          <button onClick={() => navigate('/')} className="btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Users',
      value: dashboard.overview.totalUsers,
      subValue: `${dashboard.overview.activeUsers} active`,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      trend: `+${dashboard.statistics.newUsersLast7Days} this week`,
    },
    {
      label: 'Total Posts',
      value: dashboard.overview.totalPosts,
      subValue: `${dashboard.overview.activePosts} active`,
      icon: Package,
      color: 'from-purple-500 to-purple-600',
      trend: `+${dashboard.statistics.newPostsLast7Days} this week`,
    },
    {
      label: 'Pending Reports',
      value: dashboard.overview.pendingReports,
      subValue: `${dashboard.overview.totalReports} total`,
      icon: AlertTriangle,
      color: 'from-orange-500 to-orange-600',
      trend: 'Needs attention',
    },
    {
      label: 'Total Revenue',
      value: formatRupiah(dashboard.overview.totalRevenue),
      subValue: `${dashboard.overview.totalTransactions} transactions`,
      icon: DollarSign,
      color: 'from-green-500 to-green-600',
      trend: `${dashboard.statistics.transactionsLast7Days} this week`,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
              <p className="text-blue-100">Platform overview and management</p>
            </div>
            <Shield className="w-12 h-12 opacity-50" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
              >
                <div className={`bg-gradient-to-r ${stat.color} p-4`}>
                  <div className="flex items-center justify-between">
                    <Icon className="w-8 h-8 text-white opacity-80" />
                    <TrendingUp className="w-5 h-5 text-white opacity-60" />
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    {stat.label}
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {stat.subValue}
                  </div>
                  <div className="text-xs text-green-600 dark:text-green-400 mt-2">
                    {stat.trend}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/admin/users')}
              className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors group"
            >
              <Users className="w-8 h-8 mx-auto mb-2 text-gray-600 dark:text-gray-400 group-hover:text-blue-600" />
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                Manage Users
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/posts')}
              className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-500 transition-colors group"
            >
              <Package className="w-8 h-8 mx-auto mb-2 text-gray-600 dark:text-gray-400 group-hover:text-purple-600" />
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                Moderate Posts
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/reports')}
              className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-orange-500 dark:hover:border-orange-500 transition-colors group"
            >
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-gray-600 dark:text-gray-400 group-hover:text-orange-600" />
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                Review Reports
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/activity-logs')}
              className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-green-500 dark:hover:border-green-500 transition-colors group"
            >
              <Clock className="w-8 h-8 mx-auto mb-2 text-gray-600 dark:text-gray-400 group-hover:text-green-600" />
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                Activity Logs
              </div>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Users */}
          <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Users
              </h2>
              <button
                onClick={() => navigate('/admin/users')}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Eye className="w-4 h-4" />
                View All
              </button>
            </div>
            <div className="space-y-3">
              {dashboard.recent.users.slice(0, 5).map((user) => (
                <div
                  key={user.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {user.fullName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white truncate">
                      {user.fullName}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user.email}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString('id-ID')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Posts */}
          <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Posts
              </h2>
              <button
                onClick={() => navigate('/admin/posts')}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Eye className="w-4 h-4" />
                View All
              </button>
            </div>
            <div className="space-y-3">
              {dashboard.recent.posts.slice(0, 5).map((post) => (
                <div
                  key={post.id}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {post.images?.[0] ? (
                      <img
                        src={post.images[0]}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Package className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 dark:text-white truncate">
                      {post.title}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      by {post.user.fullName}
                    </div>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                    {post.type}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Reports */}
          <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Pending Reports
              </h2>
              <button
                onClick={() => navigate('/admin/reports')}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Eye className="w-4 h-4" />
                View All
              </button>
            </div>
            {dashboard.recent.pendingReports.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
                <p>All caught up!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dashboard.recent.pendingReports.slice(0, 5).map((report) => (
                  <div
                    key={report.id}
                    className="p-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 dark:text-white text-sm truncate">
                          {report.post?.title || 'Unknown Post'}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          Reported by {report.reporter.fullName}
                        </div>
                        <div className="text-xs text-orange-600 dark:text-orange-400 mt-1 font-medium">
                          {report.reason}
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/admin/reports/${report.id}`)}
                        className="text-xs px-2 py-1 rounded bg-orange-600 text-white hover:bg-orange-700 whitespace-nowrap"
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

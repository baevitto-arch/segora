import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import FeedPage from './pages/FeedPage';
import PostDetailPage from './pages/PostDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import ChatPage from './pages/ChatPage';
import ChatListPage from './pages/ChatListPage';
import NotificationsPage from './pages/NotificationsPage';
import TrendingPage from './pages/TrendingPage';
import ReviewsPage from './pages/ReviewsPage';
import TransactionsPage from './pages/TransactionsPage';
import TransactionDetailPage from './pages/TransactionDetailPage';
import TransactionReviewPage from './pages/TransactionReviewPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminPostsPage from './pages/AdminPostsPage';
import AdminReportsPage from './pages/AdminReportsPage';
import NotFoundPage from './pages/NotFoundPage';
import OnboardingPage from './pages/OnboardingPage';

import { Home, User, LogOut, PlusCircle, MessageSquare, Bell, Flame, Package, Shield } from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { notificationApi } from './services';

function HomePage() {
  const { user, logout } = useAuthStore((state: any) => state);
  const [showNotifications, setShowNotifications] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['unreadNotifications'],
    queryFn: () => notificationApi.getUnreadCount(),
    enabled: !!user,
    refetchInterval: 10000,
  });

  const unreadCount = unreadData?.data?.count || 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2">
                <img src="/logo.png" alt="Segora" className="w-8 h-8 rounded-full" />
                <span className="text-2xl font-bold text-primary-600">Segora</span>
              </Link>
              <div className="hidden md:flex items-center gap-4">
                <Link
                  to="/"
                  className="text-gray-700 dark:text-gray-300 hover:text-primary-600 flex items-center gap-2 px-3 py-2 rounded-lg"
                >
                  <Home className="w-4 h-4" />
                  Feed
                </Link>
                <Link
                  to="/trending"
                  className="text-gray-700 dark:text-gray-300 hover:text-primary-600 flex items-center gap-2 px-3 py-2 rounded-lg"
                >
                  <Flame className="w-4 h-4" />
                  Trending
                </Link>
                <Link
                  to="/transactions"
                  className="text-gray-700 dark:text-gray-300 hover:text-primary-600 flex items-center gap-2 px-3 py-2 rounded-lg"
                >
                  <Package className="w-4 h-4" />
                  Transaksi
                </Link>
                {user?.isAdmin && (
                  <Link
                    to="/admin"
                    className="text-gray-700 dark:text-gray-300 hover:text-primary-600 flex items-center gap-2 px-3 py-2 rounded-lg"
                  >
                    <Shield className="w-4 h-4" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/create-post"
                  className="text-gray-700 dark:text-gray-300 hover:text-primary-600 flex items-center gap-2 px-3 py-2 rounded-lg"
                >
                  <PlusCircle className="w-4 h-4" />
                  Buat Post
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user ? (
                <>
                  {/* Notifications */}
                  <div className="relative">
                    <button
                      onClick={() => setShowNotifications(!showNotifications)}
                      className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-700 dark:text-gray-300"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>

                    {showNotifications && (
                      <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            Notifications
                          </h3>
                          <Link
                            to="/notifications"
                            className="text-xs text-primary-600 hover:text-primary-700"
                            onClick={() => setShowNotifications(false)}
                          >
                            View all
                          </Link>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          <Link
                            to="/notifications"
                            className="block p-4 text-center text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                            onClick={() => setShowNotifications(false)}
                          >
                            See all notifications
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chat */}
                  <Link
                    to="/chat"
                    className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-700 dark:text-gray-300"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </Link>

                  {/* Profile */}
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:text-primary-600"
                  >
                    <User className="w-5 h-5" />
                    <span className="hidden sm:inline">{user.fullName}</span>
                  </Link>

                  {/* Logout */}
                  <button
                    onClick={logout}
                    className="text-gray-700 dark:text-gray-300 hover:text-red-600 flex items-center gap-2"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="btn-outline px-4 py-2">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary px-4 py-2">
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        <Routes>
          <Route path="/" element={<FeedPage />} />
          <Route path="/post/:id" element={<PostDetailPage />} />
          <Route path="/create-post" element={<CreatePostPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/reviews/:userId" element={<ReviewsPage />} />
          <Route path="/chat" element={<ChatListPage />} />
          <Route path="/chat/:roomId" element={<ChatPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/trending" element={<TrendingPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/transactions/:id" element={<TransactionDetailPage />} />
          <Route path="/transactions/:id/review" element={<TransactionReviewPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/posts" element={<AdminPostsPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/reports/:id" element={<AdminReportsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p className="font-medium text-gray-900 dark:text-white mb-2">Segora</p>
            <p className="text-sm">Segar Campus Marketplace © 2024</p>
            <p className="text-xs mt-2">Platform jual beli khusus mahasiswa Indonesia</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore((state: any) => state);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  const hasSeenOnboarding = localStorage.getItem('segora_onboarding_done');
  const { isAuthenticated } = useAuthStore((state: any) => state);

  return (
    <Routes>
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route
        path="/login"
        element={
          !hasSeenOnboarding && !isAuthenticated
            ? <Navigate to="/onboarding" replace />
            : <LoginPage />
        }
      />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/*"
        element={
          !hasSeenOnboarding && !isAuthenticated
            ? <Navigate to="/onboarding" replace />
            : <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;

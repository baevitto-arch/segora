import { Package } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Animated 404 */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 blur-2xl opacity-20 animate-pulse" />
          <h1 className="relative text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
            404
          </h1>
        </div>

        {/* Icon */}
        <div className="mb-6">
          <Package className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-500" />
        </div>

        {/* Message */}
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Page Not Found
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
          <Link
            to="/feed"
            className="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Browse Feed
          </Link>
        </div>

        {/* Quick Links */}
        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Quick Links</p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link to="/transactions" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
              Transactions
            </Link>
            <Link to="/chat" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
              Chat
            </Link>
            <Link to="/notifications" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
              Notifications
            </Link>
            <Link to="/profile" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
              Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

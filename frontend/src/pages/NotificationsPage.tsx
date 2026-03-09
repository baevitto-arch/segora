import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '../services';
import { Bell, Check, Trash2, AlertCircle, Heart, MessageCircle, ShoppingCart } from 'lucide-react';
import { formatRelativeTime } from '../utils';

const notificationIcons: Record<string, React.ReactNode> = {
  NEW_COMMENT: <MessageCircle className="w-5 h-5" />,
  NEW_LIKE: <Heart className="w-5 h-5" />,
  NEW_MESSAGE: <MessageCircle className="w-5 h-5" />,
  POST_SOLD: <ShoppingCart className="w-5 h-5" />,
  FLASH_SALE_START: <AlertCircle className="w-5 h-5" />,
  FLASH_SALE_END: <AlertCircle className="w-5 h-5" />,
  TRANSACTION_UPDATE: <ShoppingCart className="w-5 h-5" />,
  SYSTEM: <Bell className="w-5 h-5" />,
};

const notificationColors: Record<string, string> = {
  NEW_COMMENT: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400',
  NEW_LIKE: 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400',
  NEW_MESSAGE: 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400',
  POST_SOLD: 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400',
  FLASH_SALE_START: 'bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-400',
  FLASH_SALE_END: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  TRANSACTION_UPDATE: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-400',
  SYSTEM: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
};

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', filter],
    queryFn: () =>
      notificationApi.getAll({
        unreadOnly: filter === 'unread',
      }),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const notifications = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Notifications
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Stay updated with your activities
            </p>
          </div>
          {filter === 'all' && meta?.total && meta.total > 0 && (
            <button
              onClick={() => markAllAsReadMutation.mutate()}
              className="btn-outline flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Mark all read
            </button>
          )}
        </div>

        {/* Filter */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'unread'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Unread
          </button>
        </div>

        {/* Notifications List */}
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <Bell className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No notifications
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              You're all caught up!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification: any) => (
              <div
                key={notification.id}
                className={`card p-4 transition-colors ${
                  !notification.isRead
                    ? 'bg-primary-50 dark:bg-primary-900/10 border-l-4 border-primary-600'
                    : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      notificationColors[notification.type] ||
                      notificationColors.SYSTEM
                    }`}
                  >
                    {notificationIcons[notification.type] || notificationIcons.SYSTEM}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3
                      className={`font-medium mb-1 ${
                        !notification.isRead
                          ? 'text-gray-900 dark:text-white'
                          : 'text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {notification.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <span>{formatRelativeTime(notification.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!notification.isRead && (
                      <button
                        onClick={() => markAsReadMutation.mutate(notification.id)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-600 dark:text-gray-400"
                        title="Mark as read"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteMutation.mutate(notification.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-full text-red-600 dark:text-red-400"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            <span className="px-4 py-2 text-gray-600 dark:text-gray-400">
              Page {meta.page} of {meta.totalPages}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

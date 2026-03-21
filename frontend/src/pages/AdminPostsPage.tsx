import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../services';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import {
    FileText,
    Search,
    Trash2,
    ExternalLink,
    Tag,
    ShoppingBag,
} from 'lucide-react';

const POST_TYPES = ['', 'JUAL', 'CARI'];
const POST_STATUSES = ['', 'ACTIVE', 'SOLD', 'INACTIVE', 'REPORTED', 'DELETED'];

const STATUS_COLORS: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400',
    SOLD: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-400',
    INACTIVE: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    REPORTED: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-400',
    DELETED: 'bg-red-200 text-red-800 dark:bg-red-950 dark:text-red-300',
};

export default function AdminPostsPage() {
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const limit = 20;

    const queryClient = useQueryClient();

    const { data, isLoading } = useQuery({
        queryKey: ['admin-posts', search, type, status, page],
        queryFn: () =>
            adminApi.getPosts({
                search: search || undefined,
                type: type || undefined,
                status: status || undefined,
                page,
                limit,
            }),
    });

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, newStatus }: { id: string; newStatus: string }) =>
            adminApi.updatePostStatus(id, newStatus),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
            toast.success('Post status updated');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to update post status');
        },
    });

    const deletePostMutation = useMutation({
        mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
            adminApi.deletePost(id, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
            toast.success('Post deleted successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete post');
        },
    });

    const handleDelete = (id: string, title: string) => {
        const reason = prompt(`Reason for deleting "${title}"? (leave blank for default reason)`);
        if (reason === null) return; // user cancelled
        deletePostMutation.mutate({ id, reason: reason || undefined });
    };

    const posts = data?.data?.posts || [];
    const pagination = data?.data?.pagination || { total: 0, totalPages: 0 };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-8">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Post Moderation</h1>
                            <p className="text-indigo-100">Manage and moderate all marketplace posts</p>
                        </div>
                        <FileText className="w-12 h-12 opacity-50" />
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 -mt-4">
                {/* Filters */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-6">
                    <div className="flex flex-wrap gap-4">
                        {/* Search */}
                        <div className="flex-1 min-w-[200px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                    placeholder="Search by title or description..."
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        {/* Type Filter */}
                        <div className="w-[160px]">
                            <select
                                value={type}
                                onChange={(e) => { setType(e.target.value); setPage(1); }}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">All Types</option>
                                {POST_TYPES.filter(t => t).map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div className="w-[160px]">
                            <select
                                value={status}
                                onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">All Status</option>
                                {POST_STATUSES.filter(s => s).map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Summary */}
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {pagination.total ?? 0} posts found
                </p>

                {/* Posts Table */}
                {isLoading ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                        <div className="space-y-4">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
                            ))}
                        </div>
                    </div>
                ) : posts.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
                        <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Posts Found</h3>
                        <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Post
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Seller
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Category
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Price
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {posts.map((post: any) => (
                                            <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                <td className="px-6 py-4 max-w-xs">
                                                    <div className="flex items-center gap-3">
                                                        {post.images?.[0] ? (
                                                            <img
                                                                src={post.images[0]}
                                                                alt={post.title}
                                                                className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                                                                {post.type === 'JUAL' ? (
                                                                    <ShoppingBag className="w-5 h-5 text-gray-400" />
                                                                ) : (
                                                                    <Tag className="w-5 h-5 text-gray-400" />
                                                                )}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="font-medium text-gray-900 dark:text-white truncate">{post.title}</p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                {post.type === 'JUAL' ? '🛒 Jual' : '🔍 Cari'} · {new Date(post.createdAt).toLocaleDateString('id-ID')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                                    <div>
                                                        <p className="font-medium text-gray-800 dark:text-gray-200">{post.user?.fullName}</p>
                                                        <p className="text-xs">{post.user?.email}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                                    {post.category}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-800 dark:text-gray-200">
                                                    {post.price
                                                        ? `Rp ${Number(post.price).toLocaleString('id-ID')}`
                                                        : '-'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <select
                                                        value={post.status}
                                                        onChange={(e) => updateStatusMutation.mutate({ id: post.id, newStatus: e.target.value })}
                                                        className={`text-xs px-2 py-1 rounded-full border-0 font-medium cursor-pointer focus:ring-2 focus:ring-indigo-500 ${STATUS_COLORS[post.status] || ''}`}
                                                    >
                                                        {POST_STATUSES.filter(s => s).map(s => (
                                                            <option key={s} value={s}>{s}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {/* View */}
                                                        <Link
                                                            to={`/post/${post.id}`}
                                                            className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors"
                                                            title="View Post"
                                                        >
                                                            <ExternalLink className="w-5 h-5" />
                                                        </Link>

                                                        {/* Delete */}
                                                        <button
                                                            onClick={() => handleDelete(post.id, post.title)}
                                                            className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors"
                                                            title="Delete Post"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-8">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                                >
                                    Previous
                                </button>
                                <span className="px-4 py-2 text-gray-700 dark:text-gray-300">
                                    Page {page} of {pagination.totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                                    disabled={page === pagination.totalPages}
                                    className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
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

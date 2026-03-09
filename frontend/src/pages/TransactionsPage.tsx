import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { transactionApi, chatApi, type Transaction } from '../services';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Truck,
  Wallet,
  MessageCircle,
  Star,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  Eye,
} from 'lucide-react';
import { formatRupiah, formatDate } from '../utils';

const statusConfig: Record<string, { label: string; icon: any; color: string }> = {
  PENDING: { label: 'Menunggu Konfirmasi', icon: Clock, color: 'text-yellow-600 bg-yellow-100' },
  CONFIRMED: { label: 'Dikonfirmasi', icon: CheckCircle, color: 'text-blue-600 bg-blue-100' },
  PAID: { label: 'Dibayar', icon: Wallet, color: 'text-green-600 bg-green-100' },
  SHIPPED: { label: 'Dikirim', icon: Truck, color: 'text-purple-600 bg-purple-100' },
  DELIVERED: { label: 'Diterima', icon: Package, color: 'text-indigo-600 bg-indigo-100' },
  COMPLETED: { label: 'Selesai', icon: CheckCircle, color: 'text-emerald-600 bg-emerald-100' },
  CANCELLED: { label: 'Dibatalkan', icon: XCircle, color: 'text-red-600 bg-red-100' },
  REFUNDED: { label: 'Dana Dikembalikan', icon: AlertCircle, color: 'text-orange-600 bg-orange-100' },
};

export default function TransactionsPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<'buyer' | 'seller' | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', role, statusFilter, page],
    queryFn: () => transactionApi.getMyTransactions({
      role: role === 'all' ? undefined : role,
      status: statusFilter === 'all' ? undefined : statusFilter,
      page,
      limit,
    }),
  });

  const { user } = useAuthStore((state: any) => state);

  const transactions: Transaction[] = data?.data?.transactions || [];
  const pagination = data?.data?.pagination || { total: 0, totalPages: 0 };

  const createChatMutation = useMutation({
    mutationFn: (participantId: string) => chatApi.createRoom(participantId, undefined),
    onSuccess: (data: any) => {
      navigate(`/chat/${data.data.id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to open chat');
    },
  });



  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="max-w-6xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">Riwayat Transaksi</h1>
          <p className="text-blue-100">Kelola transaksi jual beli Anda</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-4">
        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-6">
          <div className="flex flex-wrap gap-4">
            {/* Role Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Sebagai
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => { setRole('all'); setPage(1); }}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${role === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                >
                  Semua
                </button>
                <button
                  onClick={() => { setRole('buyer'); setPage(1); }}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1 ${role === 'buyer'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                >
                  <ArrowDownLeft className="w-4 h-4" />
                  Pembeli
                </button>
                <button
                  onClick={() => { setRole('seller'); setPage(1); }}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1 ${role === 'seller'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Penjual
                </button>
              </div>
            </div>

            {/* Status Filter */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Semua Status</option>
                <option value="PENDING">Menunggu Konfirmasi</option>
                <option value="CONFIRMED">Dikonfirmasi</option>
                <option value="PAID">Dibayar</option>
                <option value="SHIPPED">Dikirim</option>
                <option value="DELIVERED">Diterima</option>
                <option value="COMPLETED">Selesai</option>
                <option value="CANCELLED">Dibatalkan</option>
                <option value="REFUNDED">Dana Dikembalikan</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-4 animate-pulse">
                <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center">
            <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Belum Ada Transaksi
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {role === 'buyer'
                ? 'Mulai belanja dan lakukan transaksi pertama Anda!'
                : role === 'seller'
                  ? 'Belum ada yang membeli produk Anda'
                  : 'Anda belum memiliki transaksi apapun'}
            </p>
            {role !== 'buyer' && (
              <button
                onClick={() => navigate('/feed')}
                className="btn-primary inline-flex items-center gap-2"
              >
                <Search className="w-5 h-5" />
                Jelajahi Feed
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {transactions.map((trx) => {
                const isBuyer = trx.buyerId === user?.id;
                const status = statusConfig[trx.status] || statusConfig.PENDING;
                const StatusIcon = status.icon;

                return (
                  <div
                    key={trx.id}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
                  >
                    <div className="p-4">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                          {trx.post.images?.[0] ? (
                            <img
                              src={trx.post.images[0]}
                              alt={trx.post.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <Package className="w-8 h-8" />
                            </div>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 dark:text-white truncate mb-1">
                                {trx.post.title}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                <span className={isBuyer ? 'text-green-600' : 'text-blue-600'}>
                                  {isBuyer ? 'Membeli dari' : 'Menjual ke'}{' '}
                                  <span className="font-medium">
                                    {isBuyer ? trx.seller.fullName : trx.buyer.fullName}
                                  </span>
                                </span>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${status.color}`}
                            >
                              <StatusIcon className="w-3.5 h-3.5" />
                              {status.label}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-lg font-bold text-gray-900 dark:text-white">
                                {formatRupiah(trx.totalPrice)}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                Qty: {trx.quantity} × {formatRupiah(trx.price)}
                              </div>
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {formatDate(trx.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => navigate(`/transactions/${trx.id}`)}
                            className="btn-primary text-sm py-1.5 px-3"
                          >
                            <Eye className="w-4 h-4 inline mr-1" />
                            Lihat Detail
                          </button>
                          {trx.status === 'COMPLETED' && !trx.review && isBuyer && (
                            <button
                              onClick={() => navigate(`/transactions/${trx.id}/review`)}
                              className="btn-secondary text-sm py-1.5 px-3"
                            >
                              <Star className="w-4 h-4 inline mr-1" />
                              Beri Ulasan
                            </button>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            const otherParticipantId = isBuyer ? trx.seller.id : trx.buyer.id;
                            createChatMutation.mutate(otherParticipantId);
                          }}
                          disabled={createChatMutation.isPending}
                          className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors disabled:opacity-50"
                        >
                          <MessageCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  Sebelumnya
                </button>
                <span className="px-4 py-2 text-gray-700 dark:text-gray-300">
                  Halaman {page} dari {pagination.totalPages}
                </span>
                <button
                  onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                  disabled={page === pagination.totalPages}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  Selanjutnya
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

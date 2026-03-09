import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { transactionApi, type Transaction, chatApi } from '../services';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  Truck,
  Wallet,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Copy,
  Star,
  Edit2,
  Save,
  X,
  XCircle,
} from 'lucide-react';
import { formatRupiah, formatDate } from '../utils';

const statusSteps = [
  { status: 'PENDING', label: 'Menunggu Konfirmasi', icon: Clock },
  { status: 'CONFIRMED', label: 'Dikonfirmasi', icon: CheckCircle },
  { status: 'PAID', label: 'Dibayar', icon: Wallet },
  { status: 'SHIPPED', label: 'Dikirim', icon: Truck },
  { status: 'DELIVERED', label: 'Diterima', icon: Package },
  { status: 'COMPLETED', label: 'Selesai', icon: CheckCircle },
];

const statusConfig: Record<string, { label: string; color: string; description: string }> = {
  PENDING: { label: 'Menunggu Konfirmasi', color: 'bg-yellow-500', description: 'Menunggu konfirmasi penjual' },
  CONFIRMED: { label: 'Dikonfirmasi', color: 'bg-blue-500', description: 'Penjual mengkonfirmasi pesanan' },
  PAID: { label: 'Dibayar', color: 'bg-green-500', description: 'Pembayaran telah diterima' },
  SHIPPED: { label: 'Dikirim', color: 'bg-purple-500', description: 'Pesanan sedang dikirim' },
  DELIVERED: { label: 'Diterima', color: 'bg-indigo-500', description: 'Pesanan telah diterima' },
  COMPLETED: { label: 'Selesai', color: 'bg-emerald-500', description: 'Transaksi selesai' },
  CANCELLED: { label: 'Dibatalkan', color: 'bg-red-500', description: 'Transaksi dibatalkan' },
  REFUNDED: { label: 'Dana Dikembalikan', color: 'bg-orange-500', description: 'Dana telah dikembalikan' },
};

export default function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showEditAddress, setShowEditAddress] = useState(false);
  const [shippingAddress, setShippingAddress] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [showTrackingInput, setShowTrackingInput] = useState(false);

  const { data: transactionData, isLoading } = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => transactionApi.getById(id!),
    enabled: !!id,
  });

  const transaction: Transaction | null = transactionData?.data || null;
  const { user } = useAuthStore((state: any) => state);
  const userId = user?.id;
  const isBuyer = transaction?.buyerId === userId;
  const isSeller = transaction?.sellerId === userId;

  const createChatMutation = useMutation({
    mutationFn: (participantId: string) => chatApi.createRoom(participantId, transaction?.postId),
    onSuccess: (data: any) => {
      navigate(`/chat/${data.data.id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to open chat');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      transactionApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success('Status transaksi berhasil diperbarui');
    },
    onError: (error: any) => {
      console.error(error);
      toast.error(error.response?.data?.message || 'Gagal memperbarui status');
    },
  });

  const updateTransactionMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      transactionApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      setShowEditAddress(false);
    },
  });

  const cancelTransactionMutation = useMutation({
    mutationFn: (id: string) => transactionApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });

  const handleUpdateStatus = (status: string) => {
    if (!id) return;
    updateStatusMutation.mutate({ id, status });
  };

  const handleUpdateAddress = () => {
    if (!id || !shippingAddress) return;
    updateTransactionMutation.mutate({ id, data: { shippingAddress } });
  };

  const handleUpdateTracking = () => {
    if (!id || !trackingNumber) return;
    updateTransactionMutation.mutate({ id, data: { trackingNumber } });
  };

  const handleCancel = () => {
    if (!id) return;
    if (confirm('Apakah Anda yakin ingin membatalkan transaksi ini?')) {
      cancelTransactionMutation.mutate(id);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Transaksi Tidak Ditemukan
          </h2>
          <button onClick={() => navigate('/transactions')} className="btn-primary">
            Kembali ke Riwayat
          </button>
        </div>
      </div>
    );
  }

  const currentStatusIndex = statusSteps.findIndex(s => s.status === transaction.status);
  const status = statusConfig[transaction.status] || statusConfig.PENDING;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/transactions')}
            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                Detail Transaksi
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                ID: {transaction.id.slice(0, 8)}... • {formatDate(transaction.createdAt)}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white ${status.color}`}
            >
              {status.label}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Order Tracking Progress */}
        {transaction.status !== 'CANCELLED' && transaction.status !== 'REFUNDED' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Lacak Pesanan
            </h2>
            <div className="relative">
              {/* Progress Line */}
              <div className="absolute top-4 left-4 right-4 h-1 bg-gray-200 dark:bg-gray-700 rounded-full" />
              <div
                className="absolute top-4 left-4 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
                style={{
                  width: `${(Math.max(0, currentStatusIndex) / (statusSteps.length - 1)) * 100}%`,
                  right: 'auto',
                }}
              />

              {/* Steps */}
              <div className="relative flex justify-between">
                {statusSteps.map((step, index) => {
                  const StepIcon = step.icon;
                  const isCompleted = index <= currentStatusIndex;
                  const isCurrent = index === currentStatusIndex;

                  return (
                    <div key={step.status} className="flex flex-col items-center flex-1">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isCompleted
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
                          } ${isCurrent ? 'ring-4 ring-blue-200 dark:ring-blue-900 scale-110' : ''}`}
                      >
                        <StepIcon className="w-4 h-4" />
                      </div>
                      <span
                        className={`text-xs mt-2 text-center font-medium ${isCompleted
                          ? 'text-gray-900 dark:text-white'
                          : 'text-gray-400 dark:text-gray-500'
                          }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Current Status Description */}
            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
              {status.description}
            </p>
          </div>
        )}

        {/* Product Info */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Produk
          </h2>
          <div className="flex gap-4">
            <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              {transaction.post.images?.[0] ? (
                <img
                  src={transaction.post.images[0]}
                  alt={transaction.post.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <Package className="w-8 h-8" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {transaction.post.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {transaction.post.category} • {transaction.post.type}
              </p>
              <div className="flex items-center gap-4">
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  {formatRupiah(transaction.price)}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Qty: {transaction.quantity}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Price Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Ringkasan Harga
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Harga ({transaction.quantity}x)</span>
              <span>{formatRupiah(transaction.price * transaction.quantity)}</span>
            </div>
            <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex justify-between text-lg font-bold">
              <span className="text-gray-900 dark:text-white">Total</span>
              <span className="text-gray-900 dark:text-white">{formatRupiah(transaction.totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Buyer & Seller Info */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Buyer Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Pembeli
            </h2>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                {transaction.buyer.fullName.charAt(0)}
              </div>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {transaction.buyer.fullName}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {transaction.buyer.isVerified ? 'Terverifikasi' : 'Pengguna'}
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Mail className="w-4 h-4" />
                {transaction.buyer.email}
              </div>
              {(transaction.buyer as any).phone && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Phone className="w-4 h-4" />
                  {(transaction.buyer as any).phone}
                </div>
              )}
            </div>
          </div>

          {/* Seller Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Penjual
            </h2>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                {transaction.seller.fullName.charAt(0)}
              </div>
              <div>
                <div className="font-medium text-gray-900 dark:text-white">
                  {transaction.seller.fullName}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {transaction.seller.isVerified ? 'Terverifikasi' : 'Pengguna'}
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Mail className="w-4 h-4" />
                {transaction.seller.email}
              </div>
              {(transaction.seller as any).phone && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Phone className="w-4 h-4" />
                  {(transaction.seller as any).phone}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Shipping Info */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Informasi Pengiriman
            </h2>
            {isBuyer && transaction.status === 'PENDING' && (
              <button
                onClick={() => {
                  setShippingAddress(transaction.shippingAddress || '');
                  setShowEditAddress(true);
                }}
                className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </button>
            )}
          </div>

          {showEditAddress ? (
            <div className="space-y-4">
              <textarea
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Masukkan alamat lengkap..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleUpdateAddress}
                  className="btn-primary flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Simpan
                </button>
                <button
                  onClick={() => setShowEditAddress(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <div className="text-gray-600 dark:text-gray-400">
              {transaction.shippingAddress ? (
                <p className="whitespace-pre-line">{transaction.shippingAddress}</p>
              ) : (
                <p className="text-gray-400 dark:text-gray-500 italic">
                  Alamat pengiriman belum diisi
                </p>
              )}
            </div>
          )}

          {/* Tracking Number */}
          {(isBuyer || isSeller) && transaction.status === 'PAID' && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              {!showTrackingInput ? (
                <button
                  onClick={() => {
                    setTrackingNumber(transaction.trackingNumber || '');
                    setShowTrackingInput(true);
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <Truck className="w-4 h-4" />
                  {transaction.trackingNumber ? 'Update Resi' : 'Tambah Nomor Resi'}
                </button>
              ) : (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="Masukkan nomor resi..."
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleUpdateTracking}
                      className="btn-primary flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Simpan
                    </button>
                    <button
                      onClick={() => setShowTrackingInput(false)}
                      className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Batal
                    </button>
                  </div>
                </div>
              )}

              {transaction.trackingNumber && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Nomor Resi</div>
                      <div className="font-mono font-medium text-gray-900 dark:text-white">
                        {transaction.trackingNumber}
                      </div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(transaction.trackingNumber!)}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {(isBuyer || isSeller) && transaction.trackingNumber && transaction.status !== 'PAID' && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Nomor Resi</div>
                  <div className="font-mono font-medium text-gray-900 dark:text-white">
                    {transaction.trackingNumber}
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(transaction.trackingNumber!)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Notes */}
        {transaction.notes && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Catatan
            </h2>
            <p className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
              {transaction.notes}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Aksi
          </h2>
          <div className="flex flex-wrap gap-3">
            {/* Chat Button */}
            <button
              onClick={() => {
                if (!transaction) return;
                const otherParticipantId = isBuyer ? transaction.seller.id : transaction.buyer.id;
                createChatMutation.mutate(otherParticipantId);
              }}
              disabled={createChatMutation.isPending}
              className="btn-secondary flex items-center gap-2 flex-1 min-w-[200px] disabled:opacity-50"
            >
              <MessageCircle className="w-5 h-5" />
              {createChatMutation.isPending ? 'Membuka Chat...' : `Chat ${isBuyer ? 'Penjual' : 'Pembeli'}`}
            </button>

            {/* Status Update Buttons for Participant */}
            {isSeller && transaction.status === 'PENDING' && (
              <>
                <button
                  onClick={() => handleUpdateStatus('CONFIRMED')}
                  className="btn-primary flex items-center gap-2 flex-1 min-w-[200px]"
                >
                  <CheckCircle className="w-5 h-5" />
                  Konfirmasi
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 flex-1 min-w-[200px] justify-center"
                >
                  <XCircle className="w-5 h-5" />
                  Tolak
                </button>
              </>
            )}

            {/* Mark as Paid */}
            {isBuyer && transaction.status === 'CONFIRMED' && (
              <button
                onClick={() => handleUpdateStatus('PAID')}
                className="btn-primary flex items-center gap-2 flex-1 min-w-[200px]"
              >
                <Wallet className="w-5 h-5" />
                Tandai Sudah Bayar
              </button>
            )}

            {/* Mark as Shipped */}
            {isSeller && transaction.status === 'PAID' && (
              <button
                onClick={() => handleUpdateStatus('SHIPPED')}
                className="btn-primary flex items-center gap-2 flex-1 min-w-[200px]"
              >
                <Truck className="w-5 h-5" />
                Tandai Dikirim
              </button>
            )}

            {/* Mark as Delivered */}
            {isBuyer && transaction.status === 'SHIPPED' && (
              <button
                onClick={() => handleUpdateStatus('DELIVERED')}
                className="btn-primary flex items-center gap-2 flex-1 min-w-[200px]"
              >
                <Package className="w-5 h-5" />
                Tandai Diterima
              </button>
            )}

            {/* Complete Transaction */}
            {isBuyer && transaction.status === 'DELIVERED' && (
              <button
                onClick={() => handleUpdateStatus('COMPLETED')}
                className="btn-primary flex items-center gap-2 flex-1 min-w-[200px]"
              >
                <CheckCircle className="w-5 h-5" />
                Selesaikan Transaksi
              </button>
            )}

            {/* Cancel for Buyer */}
            {isBuyer && transaction.status === 'PENDING' && (
              <button
                onClick={handleCancel}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 flex-1 min-w-[200px] justify-center"
              >
                <XCircle className="w-5 h-5" />
                Batalkan
              </button>
            )}

            {/* Review Button */}
            {isBuyer && transaction.status === 'COMPLETED' && !transaction.review && (
              <button
                onClick={() => navigate(`/transactions/${id}/review`)}
                className="btn-secondary flex items-center gap-2 flex-1 min-w-[200px]"
              >
                <Star className="w-5 h-5" />
                Beri Ulasan
              </button>
            )}

            {/* View Review */}
            {transaction.review && (
              <div className="w-full mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                  <span className="font-semibold text-yellow-800 dark:text-yellow-200">
                    Ulasan Anda: {transaction.review.rating}/5
                  </span>
                </div>
                {transaction.review.comment && (
                  <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                    {transaction.review.comment}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

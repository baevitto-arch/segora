import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { transactionApi, reviewApi } from '../services';
import {
  ArrowLeft,
  Star,
  Package,
  Send,
  CheckCircle,
} from 'lucide-react';
import { formatRupiah } from '../utils';

export default function TransactionReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  const { data: transactionData, isLoading } = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => transactionApi.getById(id!),
    enabled: !!id,
  });

  const { data: reviewStatusData } = useQuery({
    queryKey: ['review-status', id],
    queryFn: () => transactionApi.getReviewStatus(id!),
    enabled: !!id,
  });

  const createReviewMutation = useMutation({
    mutationFn: (data: { transactionId: string; rating: number; comment?: string }) =>
      reviewApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      queryClient.invalidateQueries({ queryKey: ['review-status', id] });
      navigate(`/transactions/${id}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || rating === 0) return;

    createReviewMutation.mutate({
      transactionId: id,
      rating,
      comment: comment.trim() || undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  const transaction = transactionData?.data;
  const canReview = reviewStatusData?.data?.canReview;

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

  if (!canReview) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center p-6">
          <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {reviewStatusData?.data?.hasReview
              ? 'Anda Sudah Memberi Ulasan'
              : 'Belum Bisa Memberi Ulasan'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {reviewStatusData?.data?.hasReview
              ? 'Terima kasih atas ulasan Anda!'
              : 'Ulasan hanya bisa diberikan setelah transaksi selesai'}
          </p>
          <button
            onClick={() => navigate(`/transactions/${id}`)}
            className="btn-primary"
          >
            Kembali ke Detail Transaksi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="max-w-3xl mx-auto px-4">
          <button
            onClick={() => navigate(`/transactions/${id}`)}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Kembali
          </button>
          <h1 className="text-3xl font-bold mb-2">Beri Ulasan</h1>
          <p className="text-blue-100">Bagikan pengalaman transaksi Anda</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-4">
        {/* Product Info */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Transaksi
          </h2>
          <div className="flex gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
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
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                {transaction.post.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {transaction.post.category}
              </p>
              <div className="text-lg font-bold text-gray-900 dark:text-white">
                {formatRupiah(transaction.totalPrice)}
              </div>
            </div>
          </div>
        </div>

        {/* Rating Form */}
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Penilaian Anda
          </h2>

          {/* Star Rating */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
              Berapa bintang yang Anda berikan?
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star
                    className={`w-12 h-12 ${
                      star <= (hoverRating || rating)
                        ? 'fill-yellow-500 text-yellow-500'
                        : 'text-gray-300 dark:text-gray-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                {rating === 1 && '😞 Sangat kecewa'}
                {rating === 2 && '😐 Kecewa'}
                {rating === 3 && '😐 Biasa saja'}
                {rating === 4 && '😊 Puas'}
                {rating === 5 && '🤩 Sangat puas!'}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ulasan (opsional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ceritakan pengalaman Anda bertransaksi dengan penjual ini..."
              rows={5}
              maxLength={500}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="text-right text-sm text-gray-500 dark:text-gray-400 mt-1">
              {comment.length}/500
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={rating === 0 || createReviewMutation.isPending}
            className="w-full btn-primary py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            {createReviewMutation.isPending ? 'Mengirim...' : 'Kirim Ulasan'}
          </button>
        </form>

        {/* Info */}
        <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            💡 <strong>Tips:</strong> Ulasan Anda akan membantu pengguna lain mengenal penjual ini lebih baik.
            Berikan penilaian yang jujur dan objektif.
          </p>
        </div>
      </div>
    </div>
  );
}

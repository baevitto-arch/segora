import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { adminApi } from '../services';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  Flag,
  CheckCircle,
  XCircle,
  Eye,
  ArrowLeft,
  User,
  Package,
  Shield,
} from 'lucide-react';
import { formatDate } from '../utils';

export default function AdminReportsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [resolution, setResolution] = useState('');
  const [page, setPage] = useState(1);
  const limit = 20;

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reports', statusFilter, page],
    queryFn: () => adminApi.getReports({
      status: statusFilter === 'all' ? undefined : statusFilter,
      page,
      limit,
    }),
  });

  const { data: reportDetail } = useQuery({
    queryKey: ['admin-report', id],
    queryFn: () => adminApi.getReport(id!),
    enabled: !!id,
  });

  const resolveReportMutation = useMutation({
    mutationFn: ({ id, status, resolution }: { id: string; status: 'RESOLVED' | 'REJECTED'; resolution?: string }) =>
      adminApi.resolveReport(id, status, resolution),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-report', id] });
      setResolution('');
      if (id) navigate('/admin/reports');
      toast.success(data.message || `Report ${status.toLowerCase()} successfully`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to resolve report');
    },
  });

  const reports = data?.data?.reports || [];
  const pagination = data?.data?.pagination || { total: 0, totalPages: 0 };
  const selectedReport = reportDetail?.data;

  const handleResolve = (reportId: string, status: 'RESOLVED' | 'REJECTED') => {
    resolveReportMutation.mutate({ id: reportId, status, resolution });
  };

  const reasonConfig: Record<string, { label: string; color: string }> = {
    SPAM: { label: 'Spam', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
    FRAUD: { label: 'Fraud', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
    INAPPROPRIATE: { label: 'Inappropriate', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' },
    DUPLICATE: { label: 'Duplicate', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    WRONG_CATEGORY: { label: 'Wrong Category', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' },
    OTHER: { label: 'Other', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' },
  };

  const statusConfig: Record<string, { label: string; color: string }> = {
    PENDING: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
    REVIEWED: { label: 'Reviewed', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' },
    RESOLVED: { label: 'Resolved', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
    REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
  };

  // Detail view
  if (id && selectedReport) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <button
              onClick={() => navigate('/admin/reports')}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Reports
            </button>
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Report Detail
              </h1>
              <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusConfig[selectedReport.status]?.color}`}>
                {statusConfig[selectedReport.status]?.label}
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
          {/* Report Info */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Flag className="w-5 h-5 text-orange-500" />
              Report Information
            </h2>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Reason</div>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${reasonConfig[selectedReport.reason]?.color}`}>
                  {reasonConfig[selectedReport.reason]?.label}
                </span>
              </div>
              {selectedReport.description && (
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Description</div>
                  <p className="text-gray-900 dark:text-white p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    {selectedReport.description}
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Reported By</div>
                  <div className="font-medium text-gray-900 dark:text-white">{selectedReport.reporter?.fullName}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{selectedReport.reporter?.email}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Reported At</div>
                  <div className="font-medium text-gray-900 dark:text-white">{formatDate(selectedReport.createdAt)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Post Info */}
          {selectedReport.post && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-500" />
                Reported Post
              </h2>
              <div className="flex gap-4">
                <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {selectedReport.post.images?.[0] ? (
                    <img src={selectedReport.post.images[0]} alt={selectedReport.post.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Package className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{selectedReport.post.title}</h3>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {selectedReport.post.type} • {selectedReport.post.category}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <User className="w-4 h-4" />
                    Posted by {selectedReport.post.user?.fullName}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Resolution */}
          {selectedReport.status === 'PENDING' && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                Resolve Report
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Resolution Notes (Optional)
                  </label>
                  <textarea
                    value={resolution}
                    onChange={(e) => setResolution(e.target.value)}
                    placeholder="Add notes about this resolution..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => handleResolve(selectedReport.id, 'RESOLVED')}
                    disabled={resolveReportMutation.isPending}
                    className="btn-primary flex items-center gap-2 flex-1 justify-center disabled:opacity-50"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Mark as Resolved
                  </button>
                  <button
                    onClick={() => handleResolve(selectedReport.id, 'REJECTED')}
                    disabled={resolveReportMutation.isPending}
                    className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 flex-1 justify-center disabled:opacity-50"
                  >
                    <XCircle className="w-5 h-5" />
                    Reject Report
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Resolution History */}
          {selectedReport.status !== 'PENDING' && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Resolution
              </h2>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  {selectedReport.status === 'RESOLVED' ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  <span className="font-medium text-gray-900 dark:text-white">
                    {selectedReport.status === 'RESOLVED' ? 'Resolved' : 'Rejected'}
                  </span>
                </div>
                {selectedReport.description && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {selectedReport.description}
                  </p>
                )}
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Resolved at: {formatDate(selectedReport.resolvedAt)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Report Management</h1>
              <p className="text-orange-100">Review and moderate reported content</p>
            </div>
            <AlertTriangle className="w-12 h-12 opacity-50" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-4">
        {/* Status Filter */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-6">
          <div className="flex gap-2 overflow-x-auto">
            {['all', 'PENDING', 'REVIEWED', 'RESOLVED', 'REJECTED'].map((status) => (
              <button
                key={status}
                onClick={() => { setStatusFilter(status); setPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  statusFilter === status
                    ? 'bg-orange-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {status === 'all' ? 'All Reports' : statusConfig[status]?.label}
              </button>
            ))}
          </div>
        </div>

        {/* Reports List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-4 animate-pulse">
                <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg" />
              </div>
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
            <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No Reports Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {statusFilter === 'PENDING' ? 'All caught up! No pending reports.' : 'Try adjusting your filter.'}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {reports.map((report: any) => (
                <div
                  key={report.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${reasonConfig[report.reason]?.color}`}>
                          {reasonConfig[report.reason]?.label}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig[report.status]?.color}`}>
                          {statusConfig[report.status]?.label}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        {report.post?.title || 'Unknown Post'}
                      </h3>
                      <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        <div>Reported by: <span className="font-medium">{report.reporter?.fullName}</span></div>
                        {report.description && (
                          <div className="text-gray-500 dark:text-gray-500 italic">"{report.description}"</div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(report.createdAt)}
                      </div>
                      <button
                        onClick={() => navigate(`/admin/reports/${report.id}`)}
                        className="btn-primary text-sm flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        Review
                      </button>
                    </div>
                  </div>
                </div>
              ))}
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

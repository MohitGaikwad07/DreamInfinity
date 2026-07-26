import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { FiTrash2, FiEye, FiCheck, FiRefreshCw, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const AdminCommunityPage = () => {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchThreads = async () => {
    setLoading(true);
    try {
      const res = await adminService.getThreads(page, 10, statusFilter);
      if (res.success) {
        setThreads(res.threads);
        setTotalPages(res.pagination.pages);
      }
    } catch (err) {
      toast.error('Failed to load forum threads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [page, statusFilter]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await adminService.moderateThread(id, status);
      if (res.success) {
        toast.success(`Post status updated to ${status}.`);
        fetchThreads();
      }
    } catch (err) {
      toast.error('Failed to moderate post.');
    }
  };

  const handleDeletePermanently = async (id) => {
    if (!window.confirm('Delete this thread and all comments permanently? This action is irreversible.')) {
      return;
    }
    try {
      const res = await adminService.deleteThread(id);
      if (res.success) {
        toast.success('Thread deleted permanently.');
        fetchThreads();
      }
    } catch (err) {
      toast.error('Failed to delete thread.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Community Moderation
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Review community posts, edit status values, or remove reported threads.
        </p>
      </div>

      {/* Moderation filters bar */}
      <div className="flex justify-between items-center bg-white/2 p-4 rounded-xl border border-white/6 shadow-md">
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-400 font-medium">Filter Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="bg-[#161226] border border-white/10 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-violet-500"
          >
            <option value="">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="removed">Removed</option>
          </select>
        </div>

        <button 
          onClick={fetchThreads}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/4 transition"
          title="Refresh List"
        >
          <FiRefreshCw size={16} />
        </button>
      </div>

      {/* Threads Table */}
      <div className="bg-white/2 border border-white/6 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/4 border-b border-white/8 text-slate-400 text-xs uppercase tracking-wider font-bold">
                <th className="px-6 py-4">Author</th>
                <th className="px-6 py-4">Title & Details</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4 text-sm text-slate-200">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 w-20 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-48 bg-white/5 rounded mb-1" />
                      <div className="h-3 w-32 bg-white/5 rounded" />
                    </td>
                    <td className="px-6 py-4"><div className="h-4 w-12 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-16 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4 text-right"><div className="h-4 w-24 bg-white/5 rounded ml-auto" /></td>
                  </tr>
                ))
              ) : threads.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    No forum threads found matching selected filters.
                  </td>
                </tr>
              ) : (
                threads.map((thread) => (
                  <tr key={thread._id} className="hover:bg-white/2 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-white">{thread.author?.name || 'Deleted User'}</div>
                      <div className="text-xs text-slate-500">{thread.author?.email}</div>
                    </td>
                    <td className="px-6 py-4 max-w-md">
                      <div className="font-semibold text-slate-100 truncate" title={thread.title}>
                        {thread.title}
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex flex-wrap gap-2">
                        {thread.company && (
                          <span className="bg-white/5 px-1.5 py-0.5 rounded text-[10px]">
                            {thread.company}
                          </span>
                        )}
                        <span>Comments: {thread.commentCount || 0}</span>
                        <span>Votes: {thread.votes || 0}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-semibold text-slate-400 capitalize bg-white/5 border border-white/8 px-2 py-0.5 rounded-lg">
                        {thread.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        thread.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                      }`}>
                        {thread.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {thread.status === 'approved' ? (
                          <button
                            onClick={() => handleUpdateStatus(thread._id, 'removed')}
                            className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-300 hover:text-white rounded-lg text-xs font-bold border border-rose-500/20 transition flex items-center gap-1.5"
                            title="Flag and Hide Thread"
                          >
                            <FiAlertTriangle size={12} />
                            Flag/Hide
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUpdateStatus(thread._id, 'approved')}
                            className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-300 hover:text-white rounded-lg text-xs font-bold border border-emerald-500/20 transition flex items-center gap-1.5"
                            title="Approve and Show Thread"
                          >
                            <FiCheck size={12} />
                            Approve
                          </button>
                        )}
                        <button
                          onClick={() => handleDeletePermanently(thread._id)}
                          className="p-2 text-rose-400 hover:text-white hover:bg-rose-500/15 rounded-lg transition"
                          title="Delete Permanently"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/8 bg-white/1">
            <button
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="px-3 py-1.5 bg-[#161226] border border-white/10 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-xs font-bold transition"
            >
              Previous
            </button>
            <span className="text-xs text-slate-400">
              Page <span className="text-white font-bold">{page}</span> of <span className="text-white font-bold">{totalPages}</span>
            </span>
            <button
              onClick={() => setPage(p => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="px-3 py-1.5 bg-[#161226] border border-white/10 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-xs font-bold transition"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

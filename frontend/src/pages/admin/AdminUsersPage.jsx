import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { FiSearch, FiEdit2, FiTrash2, FiX, FiCheck, FiPlus, FiUserPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Edit Modal states
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', role: 'user', coins: 0, xp: 0, level: 1 });

  // Create Modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    coins: 0,
    xp: 0,
    level: 1
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers(page, 10, search, roleFilter);
      if (res.success) {
        setUsers(res.users);
        setTotalPages(res.pagination.pages);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to fetch users list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  // Create User submit handler
  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await adminService.createUser(createForm);
      if (res.success) {
        toast.success('User account created successfully.');
        setCreateModalOpen(false);
        setCreateForm({
          name: '',
          email: '',
          password: '',
          role: 'user',
          coins: 0,
          xp: 0,
          level: 1
        });
        fetchUsers();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create user.');
    }
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      role: user.role,
      coins: user.coins || 0,
      xp: user.xp || 0,
      level: user.level || 1,
    });
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await adminService.updateUser(editingUser._id, editForm);
      if (res.success) {
        toast.success('User updated successfully.');
        setEditingUser(null);
        fetchUsers();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update user.');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you absolutely sure you want to delete this user? This will also wipe out their resumes, code submissions, interviews, and community threads.')) {
      return;
    }
    try {
      const res = await adminService.deleteUser(id);
      if (res.success) {
        toast.success('User and data deleted successfully.');
        fetchUsers();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete user.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="text-left">
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            User Accounts Control
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Monitor user accounts, permissions, and adjust gamification parameters.
          </p>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition shadow-lg shadow-violet-600/15"
        >
          <FiPlus size={16} /> Add User
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/2 p-4 rounded-xl border border-white/6 shadow-md">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <FiSearch className="absolute left-3 top-3.5 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#161226] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>
          <button 
            type="submit"
            className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <label className="text-xs text-slate-400 font-medium">Filter Role:</label>
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className="bg-[#161226] border border-white/10 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-violet-500"
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white/2 border border-white/6 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/4 border-b border-white/8 text-slate-400 text-xs uppercase tracking-wider font-bold">
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Gamification</th>
                <th className="px-6 py-4">Joined At</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/4 text-sm text-slate-200">
              {loading ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 w-24 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-36 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-12 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-20 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-24 bg-white/5 rounded" /></td>
                    <td className="px-6 py-4 text-right"><div className="h-4 w-12 bg-white/5 rounded ml-auto" /></td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                    No users found matching query parameters.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-white/2 transition">
                    <td className="px-6 py-4 font-semibold text-white">{user.name}</td>
                    <td className="px-6 py-4 text-slate-400 text-left">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        user.role === 'admin' 
                          ? 'bg-fuchsia-500/10 text-fuchsia-300 border border-fuchsia-500/20' 
                          : 'bg-violet-500/10 text-violet-300 border border-violet-500/20'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-left">
                      <div className="flex flex-col gap-0.5 text-xs">
                        <div>Level: <span className="font-bold text-slate-200">{user.level || 1}</span></div>
                        <div>Coins: <span className="font-bold text-amber-400">{user.coins || 0}</span></div>
                        <div>XP: <span className="font-bold text-violet-400">{user.xp || 0}</span></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-left">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(user)}
                          className="p-2 text-violet-400 hover:text-white hover:bg-violet-500/15 rounded-lg transition"
                          title="Edit User"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          className="p-2 text-rose-400 hover:text-white hover:bg-rose-500/15 rounded-lg transition"
                          title="Delete User"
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

      {/* Create User Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md bg-[#120f1f] border border-white/12 rounded-2xl shadow-2xl p-6 relative my-8">
            <button
              onClick={() => setCreateModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-white/4 rounded-lg transition"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2 flex items-center gap-2">
              <FiUserPlus className="text-violet-400" /> Create New User
            </h3>
            <p className="text-xs text-slate-500 mb-6">Manually provision system administrative and student profiles.</p>

            <form onSubmit={handleCreateUser} className="space-y-4 text-left">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Name</span>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  placeholder="John Doe"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Email Address</span>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  placeholder="email@example.com"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Password</span>
                <input
                  type="password"
                  required
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  placeholder="••••••••"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Role</span>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </label>

              <div className="grid grid-cols-3 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Level</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={createForm.level}
                    onChange={(e) => setCreateForm({ ...createForm, level: parseInt(e.target.value) || 1 })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Coins</span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={createForm.coins}
                    onChange={(e) => setCreateForm({ ...createForm, coins: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">XP</span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={createForm.xp}
                    onChange={(e) => setCreateForm({ ...createForm, xp: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/8">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2.5 bg-[#1e1a30] text-slate-300 hover:text-white rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#120f1f] border border-white/12 rounded-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => setEditingUser(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 hover:bg-white/4 rounded-lg transition"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-lg font-bold text-slate-100 mb-2">Edit User Profile</h3>
            <p className="text-xs text-slate-500 mb-6">Modify system roles or update profile values.</p>

            <form onSubmit={handleUpdateUser} className="space-y-4 text-left">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Name</span>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-300">Role</span>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </label>

              <div className="grid grid-cols-3 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Level</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editForm.level}
                    onChange={(e) => setEditForm({ ...editForm, level: parseInt(e.target.value) || 1 })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Coins</span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editForm.coins}
                    onChange={(e) => setEditForm({ ...editForm, coins: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">XP</span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editForm.xp}
                    onChange={(e) => setEditForm({ ...editForm, xp: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#1a1727] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/8">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2.5 bg-[#1e1a30] text-slate-300 hover:text-white rounded-xl text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

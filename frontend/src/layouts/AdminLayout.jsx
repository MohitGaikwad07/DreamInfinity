import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice.js';
import { 
  FiUsers, 
  FiHome, 
  FiLogOut, 
  FiMenu, 
  FiMessageCircle, 
  FiTarget,
  FiAward,
  FiX,
  FiSearch,
  FiBell
} from 'react-icons/fi';
import toast from 'react-hot-toast';

export const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.success('Admin signed out.');
    navigate('/login');
  };

  const navItems = [
    { name: 'Admin Dashboard', path: '/admin/dashboard', icon: FiHome },
    { name: 'Users Control', path: '/admin/users', icon: FiUsers },
    { name: 'Community Moderation', path: '/admin/community', icon: FiMessageCircle },
    { name: 'Company Prep Center', path: '/admin/companies', icon: FiTarget },
  ];

  return (
    <div className="dashboard-app flex min-h-screen">
      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`dashboard-sidebar ${mobileOpen ? 'sidebar-open' : ''} ${collapsed ? 'sidebar-collapsed' : ''} flex flex-col`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-white/5">
          <NavLink to="/" className="sidebar-brand">
            Dream <span>Infinity</span>
            <span className="ml-1.5 text-[9px] uppercase tracking-widest bg-violet-500/20 text-violet-300 border border-violet-500/30 px-1 py-0.5 rounded font-bold">
              Admin
            </span>
          </NavLink>
          <button 
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setMobileOpen(false)}
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `side-link ${isActive ? 'side-active' : ''}`
                }
              >
                <Icon />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/8 p-3 space-y-1">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="side-link w-full text-slate-400 hover:text-white"
          >
            <FiMenu />
            <span>{collapsed ? 'Expand sidebar' : 'Collapse sidebar'}</span>
          </button>
          <NavLink 
            to="/dashboard"
            className="side-link w-full text-violet-300 hover:text-white"
          >
            <FiAward />
            <span>User Platform</span>
          </NavLink>
          <button
            onClick={handleLogout}
            className="side-link w-full text-rose-300 hover:text-rose-200"
          >
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`dashboard-main flex-1 flex flex-col min-w-0 overflow-hidden ${collapsed ? 'main-collapsed' : ''}`}>
        {/* Top Header */}
        <header className="dashboard-topbar justify-between">
          <div className="flex items-center gap-4 flex-1">
            <button
              className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/4"
              onClick={() => setMobileOpen(true)}
            >
              <FiMenu size={20} />
            </button>
            
            {/* Search Bar matching exactly */}
            <div className="dashboard-search">
              <FiSearch />
              <input type="text" placeholder="Search your workspace..." className="bg-transparent border-0 outline-none w-full text-sm text-white" />
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-4">
            <button className="ai-shortcut bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-0 shadow-lg text-xs py-1.5 px-3 rounded-lg flex items-center gap-2 cursor-pointer font-bold">
              <span>Admin Mode</span>
            </button>

            <button className="text-slate-400 hover:text-white relative p-1.5 rounded-lg hover:bg-white/5 transition">
              <FiBell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-violet-500" />
            </button>

            {/* Profile Avatar button */}
            <div className="flex items-center gap-3 border-l border-white/10 pl-4">
              <div className="avatar-dot">
                {user?.name ? user.name[0].toUpperCase() : 'A'}
              </div>
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

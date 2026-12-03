import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  FiBell, 
  FiChevronDown, 
  FiMenu, 
  FiSearch, 
  FiSettings, 
  FiUser, 
  FiZap, 
  FiTrash2, 
  FiMic, 
  FiCode, 
  FiAward,
  FiLogOut,
  FiHome,
  FiFileText,
  FiMessageCircle,
  FiVideo,
  FiBriefcase,
  FiUsers,
  FiBarChart2,
  FiShield,
  FiX,
  FiArrowRight
} from 'react-icons/fi';
import { 
  fetchNotifications, 
  markNotificationRead, 
  clearNotifications 
} from '../../redux/slices/notificationSlice.js';
import toast from 'react-hot-toast';

const WORKSPACE_ITEMS = [
  { label: 'Dashboard', desc: 'Overview, quick actions, and tasks', path: '/dashboard', icon: FiHome, keywords: 'home overview stats goals streak' },
  { label: 'Resume Analyzer', desc: 'Upload resume and check ATS score', path: '/resume', icon: FiFileText, keywords: 'resume cv pdf ats score feedback' },
  { label: 'AI Career Assistant', desc: 'Chat with Dream Infinity mentor', path: '/assistant', icon: FiMessageCircle, keywords: 'ai chat assistant mentor copilot help' },
  { label: 'AI Mock Interview', desc: 'Practice technical & behavioral rounds', path: '/mock-interview', icon: FiMic, keywords: 'mock interview practice questions evaluation' },
  { label: 'Human Interview', desc: 'Live peer video interview rooms', path: '/video-interview', icon: FiVideo, keywords: 'human video call room peer live' },
  { label: 'Skill Gap Analyzer', desc: 'Assess readiness and learning roadmap', path: '/skill-gap', icon: FiBriefcase, keywords: 'skill gap readiness roadmap learning company' },
  { label: 'Community Hub', desc: 'Interview experiences and discussions', path: '/community', icon: FiUsers, keywords: 'community forum posts experiences questions' },
  { label: 'Analytics', desc: 'Progress trends and score history', path: '/analytics', icon: FiBarChart2, keywords: 'analytics progress charts scores trends' },
  { label: 'Profile', desc: 'Manage projects, skills, and credentials', path: '/profile', icon: FiUser, keywords: 'profile projects certificates skills portfolio' },
  { label: 'Settings', desc: 'Theme, audio, and notification preferences', action: 'settings', icon: FiSettings, keywords: 'settings theme dark light mode preferences audio' },
];

const ADMIN_ITEMS = [
  { label: 'Admin Dashboard', desc: 'System metrics and user overview', path: '/admin/dashboard', icon: FiShield, keywords: 'admin stats overview' },
  { label: 'Manage Users', desc: 'User accounts and roles', path: '/admin/users', icon: FiUsers, keywords: 'admin users accounts roles' },
  { label: 'Community Moderation', desc: 'Review reported or pending threads', path: '/admin/community', icon: FiMessageCircle, keywords: 'admin community moderation' },
];

export const TopNavbar = ({ user, onMenu, onLogout, onSettings }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const { notifications } = useSelector((state) => state.notifications);

  useEffect(() => {
    if (user) {
      dispatch(fetchNotifications());
    }
  }, [dispatch, user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const handleShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  const searchableItems = useMemo(() => {
    const base = user?.role === 'admin' ? [...WORKSPACE_ITEMS, ...ADMIN_ITEMS] : WORKSPACE_ITEMS;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base.slice(0, 6);

    const matched = base.filter((item) =>
      item.label.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.keywords.toLowerCase().includes(q)
    );

    return [
      ...matched,
      {
        label: `Search Community for "${searchQuery.trim()}"`,
        desc: 'Find interview posts and questions',
        path: `/community?search=${encodeURIComponent(searchQuery.trim())}`,
        icon: FiSearch,
      },
      {
        label: `Ask AI about "${searchQuery.trim()}"`,
        desc: 'Open AI Career Assistant with this query',
        path: `/assistant?prompt=${encodeURIComponent(searchQuery.trim())}`,
        icon: FiZap,
      },
    ];
  }, [searchQuery, user?.role]);

  useEffect(() => {
    setActiveIndex(0);
  }, [searchQuery]);

  const handleSelectItem = (item) => {
    if (!item) return;
    setSearchOpen(false);
    setSearchQuery('');
    if (item.action === 'settings') {
      onSettings?.();
    } else if (item.path) {
      navigate(item.path);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (!searchOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setSearchOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, searchableItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + searchableItems.length) % Math.max(1, searchableItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectItem(searchableItems[activeIndex] || searchableItems[0]);
    } else if (e.key === 'Escape') {
      setSearchOpen(false);
      inputRef.current?.blur();
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkRead = (id) => {
    dispatch(markNotificationRead(id))
      .unwrap()
      .then(() => toast.success('Notification marked as read.'))
      .catch((err) => toast.error(err));
  };

  const handleClearAll = () => {
    dispatch(clearNotifications())
      .unwrap()
      .then(() => toast.success('Cleared all notifications.'))
      .catch((err) => toast.error(err));
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'interview': return <FiMic className="text-pink-400" />;
      case 'coding': return <FiCode className="text-blue-400" />;
      default: return <FiAward className="text-violet-400" />;
    }
  };

  return (
    <header className="dashboard-topbar">
      <button className="lg:hidden" onClick={onMenu}><FiMenu /></button>
      <div className="relative" ref={searchRef}>
        <label className="dashboard-search">
          <FiSearch className="shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search your workspace (Ctrl+K)"
            aria-label="Search your workspace"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                inputRef.current?.focus();
              }}
              className="text-violet-200/50 hover:text-white p-0.5"
              aria-label="Clear search"
            >
              <FiX size={14} />
            </button>
          )}
        </label>

        {searchOpen && (
          <div className="workspace-search-dropdown">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-violet-300/70 border-b border-white/5">
              {searchQuery.trim() ? 'Search Results' : 'Quick Navigation'}
            </div>
            <div className="max-h-72 overflow-y-auto py-1">
              {searchableItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={`${item.label}-${idx}`}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`workspace-search-item ${idx === activeIndex ? 'active' : ''}`}
                  >
                    <span className="workspace-search-icon">
                      <Icon size={14} />
                    </span>
                    <span className="min-w-0 flex-1 text-left">
                      <b className="block text-xs truncate">{item.label}</b>
                      <small className="block text-[11px] truncate opacity-65">{item.desc}</small>
                    </span>
                    <FiArrowRight size={13} className="opacity-45 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <Link to="/assistant" className="ai-shortcut">
          <FiZap />
          <span>Ask AI</span>
        </Link>

        {/* Notifications Icon with Badge */}
        <div className="relative">
          <button 
            onClick={() => { setShowNotif(!showNotif); setMenu(false); }}
            className={`rounded-lg p-2 text-violet-100/70 hover:bg-white/5 relative ${showNotif ? 'bg-white/5' : ''}`}
          >
            <FiBell />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500" />
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotif && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-white/10 bg-[#161424] p-4 shadow-2xl z-50">
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                <h4 className="text-xs font-black uppercase tracking-wider text-violet-300">Notifications ({unreadCount})</h4>
                {notifications.length > 0 && (
                  <button 
                    onClick={handleClearAll}
                    className="text-[10px] text-rose-300 hover:text-rose-400 flex items-center gap-1 font-semibold"
                  >
                    <FiTrash2 /> Clear all
                  </button>
                )}
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <div 
                      key={item._id} 
                      className={`flex gap-3 p-2.5 rounded-lg border text-xs transition cursor-pointer ${
                        item.isRead 
                          ? 'bg-transparent border-transparent text-gray-400' 
                          : 'bg-white/5 border-white/5 text-white hover:bg-white/8'
                      }`}
                      onClick={() => !item.isRead && handleMarkRead(item._id)}
                    >
                      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/5">
                        {getNotifIcon(item.type)}
                      </div>
                      <div className="flex-1">
                        <b className="font-semibold block">{item.title}</b>
                        <p className="text-[10px] mt-0.5 text-violet-200/75 leading-relaxed">{item.message}</p>
                      </div>
                      {!item.isRead && (
                        <div className="shrink-0 flex items-center">
                          <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-xs text-gray-500">
                    No new notifications
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Menu Dropdown */}
        <div className="relative">
          <button 
            onClick={() => { setMenu(!menu); setShowNotif(false); }} 
            className="flex items-center gap-2"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-blue-600 font-bold text-white">
              {user?.name?.[0] || 'U'}
            </span>
            <FiChevronDown className="hidden text-xs sm:block" />
          </button>

          {menu && (
            <div className="user-menu">
              <Link to="/profile" onClick={() => setMenu(false)}>
                <FiUser /> Profile
              </Link>
              <button onClick={() => { setMenu(false); onSettings && onSettings(); }}>
                <FiSettings /> Settings
              </button>
              <button onClick={onLogout} className="text-rose-300">
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

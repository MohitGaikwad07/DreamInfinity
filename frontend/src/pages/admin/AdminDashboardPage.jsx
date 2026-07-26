import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { adminService } from '../../services/adminService.js';
import { 
  FiUsers, 
  FiBriefcase, 
  FiMessageSquare, 
  FiFileText, 
  FiCpu,
  FiActivity,
  FiAward,
  FiTrendingUp,
  FiUserPlus,
  FiCode,
  FiSettings,
  FiMessageCircle
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { StatCard } from '../../components/dashboard/StatCard.jsx';
import { QuickActionCard } from '../../components/dashboard/QuickActionCard.jsx';
import { ChartCard } from '../../components/dashboard/ChartCard.jsx';
import toast from 'react-hot-toast';

const statIcons = [FiUsers, FiCpu, FiBriefcase, FiMessageSquare, FiFileText, FiCode];

export const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminService.getStats();
        if (res.success) {
          setStats(res.stats);
        }
      } catch (err) {
        toast.error('Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse text-left">
        <div className="h-32 bg-white/5 border border-white/5 rounded-2xl" />
        <div className="space-y-4">
          <div className="h-4 w-32 bg-white/5 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 bg-white/5 border border-white/5 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const actions = [
    [FiUsers, 'Manage Users', 'Control roles & economy stats', 'tone-purple', '/admin/users'],
    [FiMessageSquare, 'Moderate Forum', 'Review & hide flagged threads', 'tone-pink', '/admin/community'],
    [FiBriefcase, 'Company Prep', 'Add roadmaps & question banks', 'tone-blue', '/admin/companies'],
  ];

  const metrics = [
    ['Total Users', stats?.totalUsers || 0, 'Registered accounts'],
    ['Total Admins', stats?.totalAdmins || 0, 'System administrators'],
    ['Companies Added', stats?.totalCompanies || 0, 'Preparation centers'],
    ['Forum Posts', stats?.totalPosts || 0, 'Community discussions'],
    ['Resumes Parsed', stats?.totalResumes || 0, 'AI optimizations'],
    ['Code Runs', stats?.totalCodingSubmissions || 0, 'Compiler executions']
  ];

  // Process registrations for AreaChart
  const regData = stats?.userRegistrationStats || [];

  // Process coding status counts for BarChart
  const barData = stats?.submissionStats?.map(item => ({
    name: item._id?.toUpperCase() || 'UNKNOWN',
    value: item.count
  })) || [];

  return (
    <div className="space-y-7 text-left">
      {/* Welcome Banner styled exactly like user workspace */}
      <section className="welcome-panel">
        <div>
          <p className="dash-kicker">ADMINISTRATIVE CONTROL WORKSPACE</p>
          <h1>Welcome back, admin <span>✦</span></h1>
          <p>Monitor platform statistics, manage candidate accounts, and configure roadmaps.</p>
        </div>
      </section>

      {/* Quick Actions Panel */}
      <section>
        <div className="section-title">
          <div>
            <p className="dash-kicker">GET STARTED</p>
            <h2>Quick actions</h2>
          </div>
        </div>
        <div className="quick-actions">
          {actions.map(([Icon, title, text, tone, path]) => (
            <div key={title} onClick={() => navigate(path)} className="cursor-pointer">
              <QuickActionCard icon={Icon} title={title} text={text} tone={tone} />
            </div>
          ))}
        </div>
      </section>

      {/* Metrics Section */}
      <section>
        <div className="section-title">
          <div>
            <p className="dash-kicker">SYSTEM METRICS</p>
            <h2>Performance overview</h2>
          </div>
        </div>
        <div className="stats-grid-dashboard">
          {metrics.map(([title, value, trend], index) => (
            <StatCard 
              key={title} 
              title={title} 
              value={String(value)} 
              trend={trend} 
              icon={statIcons[index]} 
              index={index} 
            />
          ))}
        </div>
      </section>

      {/* Recharts section styled like main Dashboard */}
      <section className="dashboard-charts">
        <ChartCard title="User Registrations" subtitle="Signups recorded over the past 7 days">
          {regData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={regData}>
                <defs>
                  <linearGradient id="regFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity=".5" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#ffffff0d" vertical={false} />
                <XAxis dataKey="_id" stroke="#b9b4c9" fontSize={11} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#181421', border: '1px solid #ffffff1f', borderRadius: 10 }} />
                <Area dataKey="count" stroke="#a78bfa" strokeWidth={2.5} fill="url(#regFill)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[220px] items-center justify-center text-xs text-gray-500">
              No registrations recorded this week.
            </div>
          )}
        </ChartCard>

        <ChartCard title="Coding Submissions" subtitle="Submissions by completion status">
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <CartesianGrid stroke="#ffffff0d" vertical={false} />
                <XAxis dataKey="name" stroke="#b9b4c9" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#181421', border: '1px solid #ffffff1f', borderRadius: 10 }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[220px] items-center justify-center text-xs text-gray-500">
              No compilations executed yet.
            </div>
          )}
        </ChartCard>
      </section>

      {/* Gamification Distribution summary */}
      <section className="welcome-panel" style={{ background: 'linear-gradient(100deg, rgba(139, 92, 246, 0.1), rgba(255, 255, 255, 0.02))' }}>
        <div className="level-strip w-full">
          <div>
            <small>ECONOMY COINS</small>
            <b className="text-amber-400">{stats?.totalCoinsCirculation?.toLocaleString() || 0}</b>
          </div>
          <div>
            <small>DISTRIBUTED XP</small>
            <b className="text-fuchsia-400">{stats?.totalXPCirculation?.toLocaleString() || 0}</b>
          </div>
          <div>
            <small>AVG RESUME SCORE</small>
            <b className="text-emerald-400">{stats?.averageResumeScore || 0}%</b>
          </div>
          <div>
            <small>STATUS</small>
            <b className="text-blue-400">Live Sync</b>
          </div>
        </div>
      </section>

      {/* Activity Feeds */}
      <section className="dashboard-columns">
        {/* Recent Registrations Panel */}
        <div className="dash-card flex flex-col gap-4">
          <header>
            <h3>Recent System Signups</h3>
          </header>
          <div className="space-y-3.5 divide-y divide-white/5">
            {stats?.recentSignups?.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">No signups registered yet.</p>
            ) : (
              stats?.recentSignups?.map((user) => (
                <div key={user._id} className="pt-3.5 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-200">{user.name}</p>
                    <p className="text-slate-500 mt-0.5">{user.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                      user.role === 'admin' 
                        ? 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20' 
                        : 'bg-violet-500/10 text-violet-300 border-violet-500/20'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Community Threads */}
        <div className="dash-card flex flex-col gap-4">
          <header>
            <h3>Recent Forum Activities</h3>
          </header>
          <div className="space-y-3.5 divide-y divide-white/5">
            {stats?.recentActivity?.length === 0 ? (
              <p className="text-slate-500 text-xs py-4 text-center">No community threads created yet.</p>
            ) : (
              stats?.recentActivity?.map((post) => (
                <div key={post._id} className="pt-3.5 flex justify-between items-center text-xs gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-200 truncate">{post.title}</p>
                    <p className="text-slate-500 mt-0.5">Author: {post.author?.name || 'Deleted User'}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] text-slate-500">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Floating AI Button matching standard layout */}
      <Link to="/assistant" className="floating-ai" aria-label="Open AI assistant">
        <FiMessageCircle />
        <span>Ask Dream Infinity</span>
      </Link>
    </div>
  );
};

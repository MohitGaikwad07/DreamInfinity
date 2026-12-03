import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiBarChart2,
  FiCheckCircle,
  FiCpu,
  FiFileText,
  FiTrendingUp,
} from 'react-icons/fi';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import {
  loadAnalyticsOverview,
  loadInterviewAnalytics,
  loadResumeAnalytics,
  setSelectedRange,
} from '../../redux/slices/analyticsSlice.js';

import '../../styles/analytics.css';

export const AnalyticsPage = () => {
  const dispatch = useDispatch();
  const { overview, interviews, resume, selectedRange, loading } = useSelector(
    (state) => state.analytics
  );
  const isLight = useSelector((state) => state.settings.theme === 'light');

  const fetchFilteredData = (range) => {
    dispatch(loadAnalyticsOverview({ range }));
    dispatch(loadInterviewAnalytics({ range }));
  };

  useEffect(() => {
    const activeRange = ['7d', '30d', 'all'].includes(selectedRange) ? selectedRange : '30d';
    if (activeRange !== selectedRange) {
      dispatch(setSelectedRange(activeRange));
    }
    fetchFilteredData(activeRange);
    dispatch(loadResumeAnalytics());
  }, [dispatch]);

  const handleRangeChange = (range) => {
    dispatch(setSelectedRange(range));
    fetchFilteredData(range);
  };

  const isUserNew =
    !overview?.snapshots?.length &&
    !interviews?.aiInterviewsCompleted &&
    !resume?.versions?.length;

  const axisColor = isLight ? '#64748b' : 'rgba(255,255,255,0.45)';
  const tooltipStyle = isLight
    ? {
        background: '#ffffff',
        border: '1px solid rgba(15, 23, 42, 0.1)',
        color: '#0f172a',
        borderRadius: '8px',
      }
    : {
        background: 'rgba(20,20,30,0.95)',
        border: '1px solid #8b5cf6',
        color: '#fff',
        borderRadius: '8px',
      };

  const kpiCards = [
    {
      label: 'Career Score',
      val: `${overview?.overallCareerScore || 0}%`,
      sub: 'Overall readiness index',
      icon: <FiTrendingUp />,
      color: 'text-violet-400',
    },
    {
      label: 'Interview Score',
      val: `${overview?.interviewReadinessScore || 0}%`,
      sub: `${interviews?.aiInterviewsCompleted || 0} mock interviews completed`,
      icon: <FiCpu />,
      color: 'text-sky-400',
    },
    {
      label: 'Resume ATS Score',
      val: `${overview?.resumeScore || 0}%`,
      sub: `${resume?.versions?.length || 0} versions analyzed`,
      icon: <FiFileText />,
      color: 'text-emerald-400',
    },
    {
      label: 'Practice Streak',
      val: `${overview?.currentStreak || 0} Days`,
      sub: `Best: ${overview?.longestStreak || 0} days`,
      icon: <FiBarChart2 />,
      color: 'text-amber-400',
    },
  ];

  return (
    <div className="analytics-page space-y-6">
      {/* Header & Simple Date Filter */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="dash-kicker">ANALYTICS OVERVIEW</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold analytics-heading">
            Your Progress <span>Summary</span>
          </h1>
          <p className="text-xs sm:text-sm analytics-muted mt-1">
            Key metrics from your interviews, resume checks, and skill progress.
          </p>
        </div>

        <div className="date-toolbar">
          <div className="flex gap-1">
            {[
              ['7d', '7 Days'],
              ['30d', '30 Days'],
              ['all', 'All Time'],
            ].map(([r, label]) => (
              <button
                key={r}
                onClick={() => handleRangeChange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  selectedRange === r
                    ? 'bg-violet-600 text-white'
                    : 'analytics-range-btn'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {loading && !overview ? (
        <div className="text-center py-12 text-violet-400 font-semibold text-sm">
          Loading your analytics...
        </div>
      ) : isUserNew ? (
        <div className="analytics-empty-state">
          <h3 className="text-lg font-bold analytics-heading mb-2">No Progress Data Yet</h3>
          <p className="text-sm analytics-muted max-w-md mx-auto">
            Upload a resume or complete a mock interview to see your key scores and trends here.
          </p>
        </div>
      ) : (
        <>
          {/* 4 Essential KPI Cards */}
          <div className="kpi-grid">
            {kpiCards.map((card) => (
              <div className="kpi-card" key={card.label}>
                <div className="kpi-card-header">
                  <span>{card.label}</span>
                  <span className={card.color}>{card.icon}</span>
                </div>
                <div className="kpi-value-row">
                  <span className={`kpi-value ${card.color}`}>{card.val}</span>
                </div>
                <span className="text-xs analytics-muted mt-2 block">{card.sub}</span>
              </div>
            ))}
          </div>

          {/* 2 Core Trend Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="dash-card">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold analytics-heading">Career Score Trend</h3>
                <span className="text-xs analytics-muted">Over time</span>
              </div>
              <div className="h-[220px] w-full">
                {overview?.snapshots?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={overview.snapshots}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" stroke={axisColor} fontSize={10} />
                      <YAxis stroke={axisColor} domain={[0, 100]} fontSize={10} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Area
                        type="monotone"
                        dataKey="careerScore"
                        stroke="#8b5cf6"
                        fillOpacity={1}
                        fill="url(#colorScore)"
                        strokeWidth={2.5}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs analytics-muted">
                    Not enough activity yet to display a trend.
                  </div>
                )}
              </div>
            </div>

            <div className="dash-card">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold analytics-heading">Resume ATS History</h3>
                <span className="text-xs text-emerald-500 font-semibold">
                  {resume?.versions?.length || 0} versions
                </span>
              </div>
              <div className="h-[220px] w-full">
                {resume?.versions?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={resume.versions}>
                      <XAxis dataKey="versionName" stroke={axisColor} fontSize={10} />
                      <YAxis stroke={axisColor} domain={[0, 100]} fontSize={10} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs analytics-muted">
                    Upload a resume to track ATS score improvements.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 2 Simple Summary Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="dash-card space-y-4">
              <h3 className="text-sm font-bold analytics-heading">Skills Snapshot</h3>

              <div>
                <p className="text-xs font-semibold text-emerald-500 mb-2">
                  Detected Skills ({resume?.skillsAdded?.length || 0})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {resume?.skillsAdded?.length ? (
                    resume.skillsAdded.slice(0, 12).map((skill) => (
                      <span
                        key={skill}
                        className="analytics-tag-green text-xs px-2.5 py-1 rounded-md font-medium"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs analytics-muted">No skills detected from resume yet.</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-rose-500 mb-2">
                  Skills to Focus On ({resume?.missingSkills?.length || 0})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {resume?.missingSkills?.length ? (
                    resume.missingSkills.slice(0, 12).map((skill) => (
                      <span
                        key={skill}
                        className="analytics-tag-red text-xs px-2.5 py-1 rounded-md font-medium"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs analytics-muted">No missing skills flagged.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="dash-card">
              <h3 className="text-sm font-bold analytics-heading mb-3">Recent Activity</h3>
              <div className="space-y-3 max-h-[240px] overflow-y-auto pr-1">
                {overview?.timeline?.length ? (
                  overview.timeline.slice(0, 6).map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                      <FiCheckCircle className="text-violet-400 mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between items-baseline gap-2">
                          <b className="text-xs analytics-heading truncate">{item.title}</b>
                          <span className="text-[11px] analytics-muted shrink-0">
                            {new Date(item.date).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs analytics-muted mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs analytics-muted">
                    Your recent mock interviews and resume analyses will appear here.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

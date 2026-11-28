import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileUp,
  UserCheck,
} from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import {
  computeProfileCompletion,
  formatCTC,
  formatDate,
  formatRelativeTime,
  getErrorMessage,
} from '../../utils/formatters';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { CardGridSkeleton } from '../../components/common/Skeleton';

const CHART_COLORS = ['#2563EB', '#4F46E5', '#F59E0B', '#06B6D4', '#10B981', '#EF4444', '#64748B'];

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    studentService
      .getDashboard()
      .then((res) => {
        if (active) setData(res.dashboard || res);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Unable to load dashboard"
        description={error}
        action={
          <button type="button" onClick={() => window.location.reload()} className="btn-primary">
            Retry
          </button>
        }
      />
    );
  }

  const stats = data?.stats || {};
  const profile = data?.profile || null;
  const completion = data?.profileCompletion ?? computeProfileCompletion(profile);
  const upcomingDrives = data?.upcomingDrives || [];
  const recentCompanies = data?.recentCompanies || [];
  const statusBreakdown = data?.applicationStatusOverview || [];
  const recentNotifications = data?.recentNotifications || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Profile Completion */}
      <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-royal-700 p-6 text-white shadow-soft">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              Student Placement Workspace
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              Welcome back, {user?.name || 'Student'}
            </h1>
            <p className="mt-1 text-sm text-blue-100/90">
              {profile?.branch ? `${profile.branch} • Roll No: ${profile.rollNumber}` : 'Complete your academic profile to unlock automatic eligibility checking.'}
            </p>
          </div>

          <div className="w-full max-w-sm rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Profile Completion</span>
              <span>{completion}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/student/profile"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-blue-50"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Update Profile
              </Link>
              <Link
                to="/student/profile#resume"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <FileUp className="h-3.5 w-3.5" />
                {profile?.resume?.filename ? 'Update Resume' : 'Upload Resume'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Applied"
          value={stats.totalApplied ?? 0}
          subtitle="Drives applied so far"
          icon={ClipboardCheck}
          accent="royal"
        />
        <StatCard
          title="Eligible Drives"
          value={stats.eligibleDrives ?? 0}
          subtitle="Active drives matching criteria"
          icon={CheckCircle2}
          accent="navy"
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlisted ?? 0}
          subtitle="Shortlisted / Assessment / Interview"
          icon={Briefcase}
          accent="amber"
        />
        <StatCard
          title="Selected Offers"
          value={stats.selected ?? 0}
          subtitle="Final offers received"
          icon={Award}
          accent="emerald"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming Drives */}
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Upcoming &amp; Active Placement Drives
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest campus recruitment opportunities
              </p>
            </div>
            <Link to="/drives" className="text-xs font-semibold text-royal-600 hover:underline">
              View All Drives
            </Link>
          </div>

          {upcomingDrives.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No active drives yet"
              description="New placement drives posted by your Placement Officer will appear here."
            />
          ) : (
            <div className="space-y-3">
              {upcomingDrives.map((drive) => (
                <Link
                  key={drive._id}
                  to={`/drives/${drive._id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-royal-500/50 hover:bg-slate-50/70 sm:flex-row sm:items-center dark:border-slate-800 dark:hover:bg-slate-800/50"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {drive.company?.name || 'Company'} — {drive.jobRole}
                      </h3>
                      <StatusBadge status={drive.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {drive.jobLocation} &bull; CTC: {formatCTC(drive.packageCTC)} &bull; Deadline:{' '}
                      {formatDate(drive.applicationDeadline)}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {drive.isEligible !== undefined && (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                          drive.isEligible
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {drive.isEligible ? 'Eligible' : 'Not Eligible'}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Application Status Overview Chart */}
        <div className="card p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Application Status Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Distribution of your submitted applications
          </p>

          {statusBreakdown.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={ClipboardCheck}
                title="No applications yet"
                description="Apply to eligible drives to see your application pipeline."
              />
            </div>
          ) : (
            <div className="mt-4">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusBreakdown}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {statusBreakdown.map((entry, idx) => (
                        <Cell
                          key={entry.status}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {statusBreakdown.map((item, idx) => (
                  <div key={item.status} className="flex items-center gap-2 text-xs">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <span className="truncate text-slate-600 dark:text-slate-300">
                      {item.status}: <strong>{item.count}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Recently Added Companies & Recent Notifications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recently Added Companies
            </h2>
            <Link to="/companies" className="text-xs font-semibold text-royal-600 hover:underline">
              Company Directory
            </Link>
          </div>
          {recentCompanies.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No companies added yet"
              description="Recruiting partner companies will appear here."
            />
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentCompanies.map((c) => (
                <Link
                  key={c._id}
                  to={`/companies/${c._id}`}
                  className="flex items-center justify-between py-3 hover:opacity-80"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-royal-50 text-sm font-bold text-royal-700 dark:bg-royal-950/60 dark:text-royal-300">
                      {c.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {c.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {c.industry} &bull; {c.location}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-royal-600">Details &rarr;</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Notifications
            </h2>
            <Link
              to="/notifications"
              className="text-xs font-semibold text-royal-600 hover:underline"
            >
              View All
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="All caught up"
              description="Notifications about drives, shortlists, and announcements will appear here."
            />
          ) : (
            <div className="space-y-3">
              {recentNotifications.map((n) => (
                <div
                  key={n._id}
                  className={`rounded-xl border p-3.5 ${
                    n.isRead
                      ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                      : 'border-royal-200 bg-royal-50/50 dark:border-royal-800/60 dark:bg-royal-950/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {n.title}
                    </p>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

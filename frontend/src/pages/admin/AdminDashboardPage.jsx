import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  Percent,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';
import { formatCTC, formatDate, getErrorMessage } from '../../utils/formatters';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import {
  ApplicationStatusChart,
  DepartmentPlacementChart,
} from '../../components/charts/PlacementCharts';

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [deptData, setDeptData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([analyticsService.getOverview(), analyticsService.getDepartmentWise()])
      .then(([ovRes, deptRes]) => {
        setOverview(ovRes);
        setDeptData(deptRes.departments || []);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardGridSkeleton count={6} />
      </div>
    );
  }

  if (error) {
    return <EmptyState title="Unable to load TPO dashboard" description={error} />;
  }

  const stats = overview?.overview || {};
  const recentApplications = overview?.recentApplications || [];
  const recentDrives = overview?.recentDrives || [];
  const recentStudents = overview?.recentStudents || [];
  const upcomingActivities = overview?.upcomingActivities || [];
  const statusDistribution = overview?.applicationStatusDistribution || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
            Placement Officer Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time overview of campus recruitment drives, students, and offers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/drives" className="btn-primary">
            Manage Drives
          </Link>
          <Link to="/admin/analytics" className="btn-secondary">
            Full Analytics
          </Link>
        </div>
      </div>

      {/* 6 Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Students"
          value={stats.totalStudents ?? 0}
          icon={Users}
          accent="royal"
        />
        <StatCard
          title="Placed Students"
          value={stats.placedStudents ?? 0}
          icon={UserCheck}
          accent="emerald"
        />
        <StatCard
          title="Unplaced Students"
          value={stats.unplacedStudents ?? 0}
          icon={UserX}
          accent="amber"
        />
        <StatCard
          title="Total Companies"
          value={stats.totalCompanies ?? 0}
          icon={Building2}
          accent="navy"
        />
        <StatCard
          title="Active Placement Drives"
          value={stats.activeDrives ?? 0}
          icon={Briefcase}
          accent="royal"
        />
        <StatCard
          title="Placement Percentage"
          value={`${stats.placementPercentage ?? 0}%`}
          icon={Percent}
          accent="emerald"
        />
      </div>

      {/* Key Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <DepartmentPlacementChart data={deptData} />
        <ApplicationStatusChart data={statusDistribution} />
      </div>

      {/* Management Feeds */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Applications */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Applications
            </h2>
            <Link to="/admin/applications" className="text-xs font-semibold text-royal-600 hover:underline">
              Manage All
            </Link>
          </div>
          {recentApplications.length === 0 ? (
            <p className="text-sm text-slate-500">No applications submitted yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentApplications.map((app) => (
                <div key={app._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {app.student?.name || 'Student'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {app.company?.name} &bull; {app.drive?.jobRole}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Placement Drives */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Placement Drives
            </h2>
            <Link to="/admin/drives" className="text-xs font-semibold text-royal-600 hover:underline">
              Manage Drives
            </Link>
          </div>
          {recentDrives.length === 0 ? (
            <p className="text-sm text-slate-500">No placement drives created yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentDrives.map((d) => (
                <div key={d._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {d.company?.name} — {d.jobRole}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatCTC(d.packageCTC)} &bull; Deadline: {formatDate(d.applicationDeadline)}
                    </p>
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Registered Students */}
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recently Registered Students
            </h2>
            <Link to="/admin/students" className="text-xs font-semibold text-royal-600 hover:underline">
              View Directory
            </Link>
          </div>
          {recentStudents.length === 0 ? (
            <p className="text-sm text-slate-500">No students registered yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentStudents.map((s) => (
                <div key={s._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {s.user?.name || 'Student'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {s.rollNumber} &bull; {s.branch} &bull; CGPA: {s.cgpa ?? 'N/A'}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      s.isPlaced
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {s.isPlaced ? 'Placed' : 'Unplaced'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Recruitment Activities */}
        <div className="card p-5">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-royal-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming Recruitment Activities
            </h2>
          </div>
          {upcomingActivities.length === 0 ? (
            <p className="text-sm text-slate-500">No upcoming drive dates scheduled.</p>
          ) : (
            <div className="space-y-3">
              {upcomingActivities.map((act) => (
                <div
                  key={act._id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {act.company?.name} — {act.jobRole}
                    </p>
                    <p className="text-xs text-slate-500">{act.jobLocation}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-semibold text-royal-600">{formatDate(act.driveDate)}</p>
                    <p className="text-slate-400">Drive Date</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

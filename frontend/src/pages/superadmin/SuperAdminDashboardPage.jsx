import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  GitBranch,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { analyticsService } from '../../services/analyticsService';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';
import StatCard from '../../components/common/StatCard';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { TableSkeleton } from '../../components/common/Skeleton';

export default function SuperAdminDashboardPage() {
  const toast = useToast();
  const [tab, setTab] = useState('users');
  const [overview, setOverview] = useState({});
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [settings, setSettings] = useState({
    academicYear: '2026-27',
    allowRegistrations: true,
    maxApplicationsPerStudent: 15,
    defaultMaxResumeMB: 5,
  });
  const [loading, setLoading] = useState(true);

  const [officerModal, setOfficerModal] = useState(false);
  const [officerForm, setOfficerForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [deptModal, setDeptModal] = useState(false);
  const [deptForm, setDeptForm] = useState({ code: '', name: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, usrRes, deptRes, setRes, logRes] = await Promise.all([
        analyticsService.getOverview(),
        adminService.getUsers({ limit: 50 }),
        adminService.getDepartments(),
        adminService.getSettings(),
        adminService.getActivityLogs({ limit: 30 }),
      ]);
      setOverview(ovRes.overview || {});
      setUsers(usrRes.users || []);
      setDepartments(deptRes.departments || []);
      if (setRes.settings) setSettings(setRes.settings);
      setLogs(logRes.logs || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateOfficer = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminService.createOfficer(officerForm);
      toast.success('Placement Officer account created.');
      setOfficerModal(false);
      setOfficerForm({ name: '', email: '', phone: '', password: '' });
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleUser = async (u) => {
    try {
      await adminService.toggleUserStatus(u._id, !u.isActive);
      toast.success(`User ${!u.isActive ? 'activated' : 'deactivated'}.`);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminService.createDepartment({
        code: deptForm.code.trim().toUpperCase(),
        name: deptForm.name.trim(),
      });
      toast.success('Department added.');
      setDeptModal(false);
      setDeptForm({ code: '', name: '' });
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDepartment = async (id) => {
    try {
      await adminService.deleteDepartment(id);
      toast.success('Department deleted.');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminService.updateSettings({
        academicYear: settings.academicYear,
        allowRegistrations: settings.allowRegistrations,
        maxApplicationsPerStudent: Number(settings.maxApplicationsPerStudent),
        defaultMaxResumeMB: Number(settings.defaultMaxResumeMB),
      });
      toast.success('System settings saved.');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
            Super Admin Governance
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage placement officers, users, college departments, system settings, and audit logs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setOfficerModal(true)} className="btn-primary">
            <UserPlus className="h-4 w-4" /> Add Placement Officer
          </button>
          <button type="button" onClick={() => setDeptModal(true)} className="btn-secondary">
            <Plus className="h-4 w-4" /> Add Department
          </button>
        </div>
      </div>

      {/* System Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={overview.totalStudents ?? 0}
          icon={Users}
          accent="royal"
        />
        <StatCard
          title="Placement Officers"
          value={users.filter((u) => u.role === 'officer').length}
          icon={ShieldCheck}
          accent="navy"
        />
        <StatCard
          title="Total Companies"
          value={overview.totalCompanies ?? 0}
          icon={Building2}
          accent="emerald"
        />
        <StatCard
          title="Departments"
          value={departments.length}
          icon={GitBranch}
          accent="amber"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: 'users', label: 'Officers & Users', icon: Users },
          { key: 'departments', label: 'Departments & Branches', icon: GitBranch },
          { key: 'settings', label: 'System Settings', icon: Settings },
          { key: 'logs', label: 'Activity Logs', icon: Activity },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
                tab === t.key
                  ? 'border-royal-600 text-royal-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : tab === 'users' ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 uppercase text-xs font-bold text-royal-600">
                      {u.role}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role !== 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggleUser(u)}
                          className="btn-secondary px-3 py-1 text-xs"
                        >
                          {u.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'departments' ? (
        departments.length === 0 ? (
          <EmptyState
            icon={GitBranch}
            title="No departments configured"
            description="Add departments like CSE, IT, ECE to make them selectable during student registration."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((d) => (
              <div key={d._id} className="card flex items-center justify-between p-4">
                <div>
                  <span className="rounded bg-royal-50 px-2 py-0.5 text-xs font-bold text-royal-700">
                    {d.code}
                  </span>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {d.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteDepartment(d._id)}
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )
      ) : tab === 'settings' ? (
        <form onSubmit={handleSaveSettings} className="card max-w-xl space-y-4 p-6">
          <div>
            <label className="label-text">Active Academic Year</label>
            <input
              type="text"
              value={settings.academicYear || ''}
              onChange={(e) => setSettings({ ...settings, academicYear: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Max Applications Per Student</label>
            <input
              type="number"
              min="1"
              value={settings.maxApplicationsPerStudent ?? 15}
              onChange={(e) =>
                setSettings({ ...settings, maxApplicationsPerStudent: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Default Max Resume Upload Size (MB)</label>
            <input
              type="number"
              min="1"
              max="20"
              value={settings.defaultMaxResumeMB ?? 5}
              onChange={(e) => setSettings({ ...settings, defaultMaxResumeMB: e.target.value })}
              className="input-field"
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(settings.allowRegistrations)}
              onChange={(e) => setSettings({ ...settings, allowRegistrations: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-royal-600"
            />
            Allow new student self-registration
          </label>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity logs yet"
          description="Administrative actions will be audited here automatically."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Target</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{log.actor?.name || 'System'}</p>
                      <p className="text-xs text-slate-500">{log.actorRole}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-royal-600">{log.action}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {log.targetModel}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={officerModal}
        onClose={() => setOfficerModal(false)}
        title="Add Placement Officer (TPO)"
      >
        <form onSubmit={handleCreateOfficer} className="space-y-4">
          <div>
            <label className="label-text">Full Name *</label>
            <input
              type="text"
              required
              value={officerForm.name}
              onChange={(e) => setOfficerForm({ ...officerForm, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Official Email *</label>
            <input
              type="email"
              required
              value={officerForm.email}
              onChange={(e) => setOfficerForm({ ...officerForm, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Phone Number *</label>
            <input
              type="tel"
              required
              value={officerForm.phone}
              onChange={(e) => setOfficerForm({ ...officerForm, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Temporary Password *</label>
            <input
              type="password"
              required
              minLength={6}
              value={officerForm.password}
              onChange={(e) => setOfficerForm({ ...officerForm, password: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setOfficerModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Creating...' : 'Create Officer'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={deptModal}
        onClose={() => setDeptModal(false)}
        title="Add Department / Branch"
      >
        <form onSubmit={handleCreateDepartment} className="space-y-4">
          <div>
            <label className="label-text">Branch Code *</label>
            <input
              type="text"
              required
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
              className="input-field uppercase"
              placeholder="e.g., CSE"
            />
          </div>
          <div>
            <label className="label-text">Full Department Name *</label>
            <input
              type="text"
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              className="input-field"
              placeholder="Computer Science & Engineering"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setDeptModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Add Department'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, Eye } from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import { APPLICATION_STATUSES } from '../../utils/constants';
import { formatCTC, formatDate, formatDateTime, getErrorMessage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { TableSkeleton } from '../../components/common/Skeleton';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    setLoading(true);
    applicationService
      .getMyApplications({ status: statusFilter || undefined })
      .then((res) => setApplications(res.applications || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">My Applications</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track your application history and selection timeline across placement drives.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-full sm:w-56"
        >
          <option value="">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : error ? (
        <EmptyState title="Failed to load applications" description={error} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications found"
          description="Explore eligible placement drives and submit your applications."
          action={
            <Link to="/drives" className="btn-primary">
              Browse Placement Drives
            </Link>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Company &amp; Role</th>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Applied On</th>
                  <th className="px-5 py-3.5">Current Status</th>
                  <th className="px-5 py-3.5 text-right">Timeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {app.company?.name || app.drive?.company?.name || 'Company'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {app.drive?.jobRole || 'Role'}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-700 dark:text-slate-300">
                      {formatCTC(app.drive?.packageCTC)}
                    </td>
                    <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(app.appliedAt || app.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Timeline
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={`Application Timeline — ${selectedApp?.company?.name || selectedApp?.drive?.company?.name || ''}`}
      >
        {selectedApp && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedApp.drive?.jobRole}
                </p>
                <p className="text-xs text-slate-500">
                  CTC: {formatCTC(selectedApp.drive?.packageCTC)}
                </p>
              </div>
              <StatusBadge status={selectedApp.status} />
            </div>

            <ol className="relative ml-3 border-l-2 border-royal-200 space-y-5 dark:border-royal-800">
              {(selectedApp.statusHistory?.length
                ? selectedApp.statusHistory
                : [{ status: selectedApp.status, updatedAt: selectedApp.createdAt }]
              ).map((entry, idx) => (
                <li key={idx} className="ml-5">
                  <span className="absolute -left-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-royal-600 text-white">
                    {entry.status === 'Selected' ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={entry.status} />
                    <span className="text-xs text-slate-400">
                      {formatDateTime(entry.updatedAt)}
                    </span>
                  </div>
                  {entry.remarks && (
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {entry.remarks}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
      </Modal>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { ClipboardCheck, Edit3, FileText } from 'lucide-react';
import { applicationService } from '../../services/applicationService';
import { driveService } from '../../services/driveService';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';
import { APPLICATION_STATUSES } from '../../utils/constants';
import { formatDate, getErrorMessage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import { TableSkeleton } from '../../components/common/Skeleton';

export default function ApplicationManagementPage() {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [drives, setDrives] = useState([]);
  const [driveFilter, setDriveFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [editingApp, setEditingApp] = useState(null);
  const [newStatus, setNewStatus] = useState('Shortlisted');
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    driveService
      .getAll({ limit: 100 })
      .then((res) => setDrives(res.drives || []))
      .catch(() => {});
  }, []);

  const fetchApplications = useCallback(() => {
    setLoading(true);
    applicationService
      .getAll({
        driveId: driveFilter || undefined,
        status: statusFilter || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        setApplications(res.applications || []);
        setPagination(res.pagination || { total: 0, totalPages: 1 });
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [driveFilter, statusFilter, page, toast]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const openStatusModal = (app) => {
    setEditingApp(app);
    setNewStatus(app.status);
    setRemarks('');
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!editingApp) return;
    setUpdating(true);
    try {
      await applicationService.updateStatus(editingApp._id, {
        status: newStatus,
        remarks: remarks.trim(),
      });
      toast.success('Application status updated and student notified.');
      setEditingApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const handleDownloadResume = async (studentId, originalName) => {
    try {
      const blob = await studentService.downloadResumeBlob(studentId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = originalName || 'resume.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Resume not available.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
          Application Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Review student applications by drive, download resumes, and advance selection stages.
        </p>
      </div>

      <div className="card grid gap-3 p-4 sm:grid-cols-2">
        <select
          value={driveFilter}
          onChange={(e) => {
            setDriveFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Placement Drives</option>
          {drives.map((d) => (
            <option key={d._id} value={d._id}>
              {d.company?.name || 'Company'} — {d.jobRole}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Application Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No applications found"
          description="Applications submitted by students will appear here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Company &amp; Role</th>
                  <th className="px-5 py-3.5">CGPA / Branch</th>
                  <th className="px-5 py-3.5">Applied On</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {app.student?.name || 'Student'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {app.studentProfile?.rollNumber || app.student?.email}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {app.company?.name || app.drive?.company?.name}
                      </p>
                      <p className="text-xs text-slate-500">{app.drive?.jobRole}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                      {app.studentProfile?.cgpa ?? 'N/A'} CGPA &bull;{' '}
                      {app.studentProfile?.branch || 'N/A'}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(app.appliedAt || app.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {app.studentProfile?.resume?.filename && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadResume(
                                app.student?._id || app.student,
                                app.studentProfile.resume.originalName
                              )
                            }
                            className="btn-secondary px-2.5 py-1.5 text-xs"
                            title="Download Resume"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openStatusModal(app)}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Update Status
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        isOpen={Boolean(editingApp)}
        onClose={() => setEditingApp(null)}
        title={`Update Status — ${editingApp?.student?.name || ''}`}
      >
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div>
            <label className="label-text">New Application Status *</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="input-field"
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Remarks / Interview Details (optional)</label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="input-field"
              placeholder="e.g., Technical interview scheduled on Friday at 10:30 AM."
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingApp(null)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={updating} className="btn-primary">
              {updating ? 'Updating...' : 'Save Status Update'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

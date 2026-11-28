import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { driveService } from '../../services/driveService';
import { companyService } from '../../services/companyService';
import { adminService } from '../../services/adminService';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { DEFAULT_BRANCHES, DRIVE_STATUSES } from '../../utils/constants';
import { formatCTC, formatDate, getErrorMessage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { TableSkeleton } from '../../components/common/Skeleton';

const EMPTY_DRIVE = {
  company: '',
  jobRole: '',
  jobDescription: '',
  jobLocation: '',
  packageCTC: '',
  minCgpa: '6.5',
  eligibleBranches: ['CSE', 'IT'],
  maxBacklogs: '0',
  minTenthPercentage: '60',
  minTwelfthPercentage: '60',
  passingYear: String(new Date().getFullYear() + 1),
  requiredSkillsText: '',
  applicationDeadline: '',
  driveDate: '',
  selectionProcessText: 'Online Assessment, Technical Interview, HR Interview',
  vacancies: '5',
  status: 'Active',
};

export default function DriveManagementPage() {
  const toast = useToast();
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_DRIVE);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    Promise.allSettled([
      companyService.getAll({ limit: 100 }),
      adminService.getPublicDepartments(),
    ]).then(([compRes, deptRes]) => {
      if (compRes.status === 'fulfilled') setCompanies(compRes.value.companies || []);
      if (deptRes.status === 'fulfilled' && Array.isArray(deptRes.value?.departments)) {
        const codes = deptRes.value.departments.map((d) => d.code);
        if (codes.length > 0) setBranches(codes);
      }
    });
  }, []);

  const fetchDrives = useCallback(() => {
    setLoading(true);
    driveService
      .getAll({
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        page,
        limit: 10,
      })
      .then((res) => {
        setDrives(res.drives || []);
        setPagination(res.pagination || { total: 0, totalPages: 1 });
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, statusFilter, page, toast]);

  useEffect(() => {
    fetchDrives();
  }, [fetchDrives]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_DRIVE, company: companies[0]?._id || '' });
    setModalOpen(true);
  };

  const openEditModal = (d) => {
    setEditingId(d._id);
    setForm({
      company: d.company?._id || d.company || '',
      jobRole: d.jobRole || '',
      jobDescription: d.jobDescription || '',
      jobLocation: d.jobLocation || '',
      packageCTC: String(d.packageCTC ?? ''),
      minCgpa: String(d.eligibility?.minCgpa ?? 0),
      eligibleBranches: d.eligibility?.eligibleBranches || [],
      maxBacklogs: String(d.eligibility?.maxBacklogs ?? 0),
      minTenthPercentage: String(d.eligibility?.minTenthPercentage ?? 0),
      minTwelfthPercentage: String(d.eligibility?.minTwelfthPercentage ?? 0),
      passingYear: String(d.eligibility?.passingYear ?? new Date().getFullYear() + 1),
      requiredSkillsText: (d.requiredSkills || []).join(', '),
      applicationDeadline: d.applicationDeadline ? d.applicationDeadline.slice(0, 10) : '',
      driveDate: d.driveDate ? d.driveDate.slice(0, 10) : '',
      selectionProcessText: (d.selectionProcess || []).join(', '),
      vacancies: String(d.vacancies ?? 1),
      status: d.status || 'Active',
    });
    setModalOpen(true);
  };

  const toggleBranch = (b) => {
    setForm((prev) => ({
      ...prev,
      eligibleBranches: prev.eligibleBranches.includes(b)
        ? prev.eligibleBranches.filter((x) => x !== b)
        : [...prev.eligibleBranches, b],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company) {
      toast.error('Please select a company first.');
      return;
    }
    if (form.eligibleBranches.length === 0) {
      toast.error('Select at least one eligible branch.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        company: form.company,
        jobRole: form.jobRole.trim(),
        jobDescription: form.jobDescription.trim(),
        jobLocation: form.jobLocation.trim(),
        packageCTC: Number(form.packageCTC),
        eligibility: {
          minCgpa: Number(form.minCgpa),
          eligibleBranches: form.eligibleBranches,
          maxBacklogs: Number(form.maxBacklogs),
          minTenthPercentage: Number(form.minTenthPercentage),
          minTwelfthPercentage: Number(form.minTwelfthPercentage),
          passingYear: Number(form.passingYear),
        },
        requiredSkills: form.requiredSkillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        applicationDeadline: form.applicationDeadline,
        driveDate: form.driveDate,
        selectionProcess: form.selectionProcessText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        vacancies: Number(form.vacancies),
        status: form.status,
      };
      if (editingId) {
        await driveService.update(editingId, payload);
        toast.success('Placement drive updated.');
      } else {
        await driveService.create(payload);
        toast.success('Placement drive created and eligible students notified!');
      }
      setModalOpen(false);
      fetchDrives();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await driveService.remove(deleteTarget._id);
      toast.success('Placement drive deleted.');
      setDeleteTarget(null);
      fetchDrives();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
            Placement Drive Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure job openings, cutoffs, deadlines, and recruitment rounds.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" />
          Create Drive
        </button>
      </div>

      <div className="card grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-field pl-9"
            placeholder="Search drives by role or skill..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Statuses</option>
          {DRIVE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : drives.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No placement drives created"
          description="Create a drive to publish openings and notify students."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Company &amp; Role</th>
                  <th className="px-5 py-3.5">CTC / Vacancies</th>
                  <th className="px-5 py-3.5">Cutoff</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {drives.map((d) => (
                  <tr key={d._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {d.company?.name || 'Company'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {d.jobRole} &bull; {d.jobLocation}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{formatCTC(d.packageCTC)}</p>
                      <p className="text-xs text-slate-500">{d.vacancies} openings</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                      CGPA &ge; {d.eligibility?.minCgpa ?? 0} &bull;{' '}
                      {(d.eligibility?.eligibleBranches || []).join(', ')}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
                      {formatDate(d.applicationDeadline)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(d)}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(d)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Placement Drive' : 'Create Placement Drive'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Company *</label>
            <select
              required
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="input-field"
            >
              <option value="">Select company...</option>
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Job Role *</label>
            <input
              type="text"
              required
              value={form.jobRole}
              onChange={(e) => setForm({ ...form, jobRole: e.target.value })}
              className="input-field"
              placeholder="Software Engineer"
            />
          </div>
          <div>
            <label className="label-text">Job Location *</label>
            <input
              type="text"
              required
              value={form.jobLocation}
              onChange={(e) => setForm({ ...form, jobLocation: e.target.value })}
              className="input-field"
              placeholder="Hyderabad / Remote"
            />
          </div>
          <div>
            <label className="label-text">Salary Package (CTC in LPA) *</label>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              value={form.packageCTC}
              onChange={(e) => setForm({ ...form, packageCTC: e.target.value })}
              className="input-field"
              placeholder="12.5"
            />
          </div>
          <div>
            <label className="label-text">Minimum CGPA *</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              required
              value={form.minCgpa}
              onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Max Active Backlogs *</label>
            <input
              type="number"
              min="0"
              required
              value={form.maxBacklogs}
              onChange={(e) => setForm({ ...form, maxBacklogs: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Min 10th Percentage *</label>
            <input
              type="number"
              min="0"
              max="100"
              required
              value={form.minTenthPercentage}
              onChange={(e) => setForm({ ...form, minTenthPercentage: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Min 12th Percentage *</label>
            <input
              type="number"
              min="0"
              max="100"
              required
              value={form.minTwelfthPercentage}
              onChange={(e) => setForm({ ...form, minTwelfthPercentage: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Passing Year *</label>
            <input
              type="number"
              min="2020"
              max="2035"
              required
              value={form.passingYear}
              onChange={(e) => setForm({ ...form, passingYear: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Vacancies *</label>
            <input
              type="number"
              min="1"
              required
              value={form.vacancies}
              onChange={(e) => setForm({ ...form, vacancies: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Application Deadline *</label>
            <input
              type="date"
              required
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Drive Date *</label>
            <input
              type="date"
              required
              value={form.driveDate}
              onChange={(e) => setForm({ ...form, driveDate: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Drive Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-field"
            >
              {DRIVE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Required Skills (comma-separated)</label>
            <input
              type="text"
              value={form.requiredSkillsText}
              onChange={(e) => setForm({ ...form, requiredSkillsText: e.target.value })}
              className="input-field"
              placeholder="React, Java, SQL"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Eligible Branches *</label>
            <div className="flex flex-wrap gap-2">
              {branches.map((b) => (
                <button
                  type="button"
                  key={b}
                  onClick={() => toggleBranch(b)}
                  className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                    form.eligibleBranches.includes(b)
                      ? 'border-royal-600 bg-royal-600 text-white'
                      : 'border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Selection Process Rounds (comma-separated)</label>
            <input
              type="text"
              value={form.selectionProcessText}
              onChange={(e) => setForm({ ...form, selectionProcessText: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Job Description *</label>
            <textarea
              rows={3}
              required
              value={form.jobDescription}
              onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingId ? 'Save Drive' : 'Publish Drive'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Placement Drive"
        message={`Delete the "${deleteTarget?.jobRole}" drive? Existing applications linked to it will also be affected.`}
        confirmText="Delete Drive"
      />
    </div>
  );
}

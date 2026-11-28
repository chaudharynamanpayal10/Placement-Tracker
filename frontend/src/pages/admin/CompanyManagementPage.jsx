import { useCallback, useEffect, useState } from 'react';
import { Building2, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { companyService } from '../../services/companyService';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import { TableSkeleton } from '../../components/common/Skeleton';

const EMPTY_COMPANY = {
  name: '',
  logoUrl: '',
  industry: 'Software & IT',
  website: '',
  location: '',
  description: '',
  hrName: '',
  hrEmail: '',
  hrPhone: '',
};

export default function CompanyManagementPage() {
  const toast = useToast();
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COMPANY);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const fetchCompanies = useCallback(() => {
    setLoading(true);
    companyService
      .getAll({ search: debouncedSearch || undefined, page, limit: 10 })
      .then((res) => {
        setCompanies(res.companies || []);
        setPagination(res.pagination || { total: 0, totalPages: 1 });
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, page, toast]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_COMPANY);
    setModalOpen(true);
  };

  const openEditModal = (company) => {
    setEditingId(company._id);
    setForm({
      name: company.name || '',
      logoUrl: company.logoUrl || '',
      industry: company.industry || 'Software & IT',
      website: company.website || '',
      location: company.location || '',
      description: company.description || '',
      hrName: company.hrContact?.name || '',
      hrEmail: company.hrContact?.email || '',
      hrPhone: company.hrContact?.phone || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        logoUrl: form.logoUrl.trim(),
        industry: form.industry.trim(),
        website: form.website.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        hrContact: {
          name: form.hrName.trim(),
          email: form.hrEmail.trim(),
          phone: form.hrPhone.trim(),
        },
      };
      if (editingId) {
        await companyService.update(editingId, payload);
        toast.success('Company updated successfully.');
      } else {
        await companyService.create(payload);
        toast.success('Company created successfully.');
      }
      setModalOpen(false);
      fetchCompanies();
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
      await companyService.remove(deleteTarget._id);
      toast.success('Company deleted.');
      setDeleteTarget(null);
      fetchCompanies();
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
            Company Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Add, update, and manage recruiting partner organizations.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Company
        </button>
      </div>

      <div className="card p-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-field pl-9"
            placeholder="Search companies by name or location..."
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies added yet"
          description="Click Add Company to onboard your first recruiter."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Industry</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">HR Contact</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {companies.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                      {c.website && (
                        <a
                          href={c.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-royal-600 hover:underline"
                        >
                          {c.website}
                        </a>
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{c.industry}</td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">{c.location}</td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {c.hrContact?.name ? (
                        <>
                          <p className="font-medium text-slate-700 dark:text-slate-200">
                            {c.hrContact.name}
                          </p>
                          <p>{c.hrContact.email}</p>
                        </>
                      ) : (
                        'Not provided'
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                          aria-label={`Edit ${c.name}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/50"
                          aria-label={`Delete ${c.name}`}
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
        title={editingId ? 'Edit Company' : 'Add New Company'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Company Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="e.g., Infosys"
            />
          </div>
          <div>
            <label className="label-text">Industry *</label>
            <input
              type="text"
              required
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="input-field"
              placeholder="Software & IT"
            />
          </div>
          <div>
            <label className="label-text">Location *</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="input-field"
              placeholder="Bengaluru, India"
            />
          </div>
          <div>
            <label className="label-text">Website URL</label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="input-field"
              placeholder="https://example.com"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Company Logo URL (optional)</label>
            <input
              type="url"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              className="input-field"
              placeholder="https://..."
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
              placeholder="Brief overview of the organization..."
            />
          </div>
          <div>
            <label className="label-text">HR Contact Name (optional)</label>
            <input
              type="text"
              value={form.hrName}
              onChange={(e) => setForm({ ...form, hrName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">HR Email (optional)</label>
            <input
              type="email"
              value={form.hrEmail}
              onChange={(e) => setForm({ ...form, hrEmail: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-text">HR Phone (optional)</label>
            <input
              type="text"
              value={form.hrPhone}
              onChange={(e) => setForm({ ...form, hrPhone: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Company'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Company"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmText="Delete"
      />
    </div>
  );
}

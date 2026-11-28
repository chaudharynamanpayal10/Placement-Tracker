import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, FileText, Search, Users } from 'lucide-react';
import { studentService } from '../../services/studentService';
import { adminService } from '../../services/adminService';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { DEFAULT_BRANCHES } from '../../utils/constants';
import { formatCTC, getErrorMessage } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { TableSkeleton } from '../../components/common/Skeleton';

export default function StudentManagementPage() {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [branches, setBranches] = useState(DEFAULT_BRANCHES);
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [placed, setPlaced] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [exporting, setExporting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    adminService
      .getPublicDepartments()
      .then((res) => {
        if (Array.isArray(res.departments) && res.departments.length > 0) {
          setBranches(res.departments.map((d) => d.code));
        }
      })
      .catch(() => {});
  }, []);

  const fetchStudents = useCallback(() => {
    setLoading(true);
    studentService
      .getAllStudents({
        search: debouncedSearch || undefined,
        branch: branch || undefined,
        minCgpa: minCgpa || undefined,
        placed: placed || undefined,
        page,
        limit: 10,
      })
      .then((res) => {
        setStudents(res.students || []);
        setPagination(res.pagination || { total: 0, totalPages: 1 });
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, branch, minCgpa, placed, page, toast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const blob = await studentService.exportStudentsCsv({
        branch: branch || undefined,
        minCgpa: minCgpa || undefined,
        placed: placed || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `students-placement-report-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV report exported.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  const handleViewResume = async (studentUserId, originalName) => {
    try {
      const blob = await studentService.downloadResumeBlob(studentUserId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = originalName || 'student-resume.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Resume not available.'));
    }
  };

  const handleToggleAccountStatus = async (studentRecord) => {
    const userId = studentRecord.user?._id || studentRecord.user;
    const nextActive = !studentRecord.user?.isActive;
    try {
      await studentService.toggleStudentStatus(userId, nextActive);
      toast.success(`Student account ${nextActive ? 'activated' : 'suspended'}.`);
      fetchStudents();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Student Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Filter eligible cohorts, inspect student resumes, and export placement records.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="btn-primary"
        >
          <Download className="h-4 w-4" />
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-field pl-9"
            placeholder="Search name, email, roll no..."
          />
        </div>
        <select
          value={branch}
          onChange={(e) => {
            setBranch(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Branches</option>
          {branches.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <input
          type="number"
          step="0.5"
          min="0"
          max="10"
          value={minCgpa}
          onChange={(e) => {
            setMinCgpa(e.target.value);
            setPage(1);
          }}
          className="input-field"
          placeholder="Min CGPA (e.g., 7.5)"
        />
        <select
          value={placed}
          onChange={(e) => {
            setPlaced(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Placement Statuses</option>
          <option value="true">Placed Only</option>
          <option value="false">Unplaced Only</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={6} />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students match your filters"
          description="Try adjusting branch, CGPA, or search criteria."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Roll No / Branch</th>
                  <th className="px-5 py-3.5">CGPA / Backlogs</th>
                  <th className="px-5 py-3.5">Placement Status</th>
                  <th className="px-5 py-3.5">Resume</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {students.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {s.user?.name || 'Student'}
                      </p>
                      <p className="text-xs text-slate-500">{s.user?.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {s.rollNumber}
                      </p>
                      <p className="text-xs text-slate-500">
                        {s.branch} &bull; Batch {s.passingYear}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{s.cgpa ?? 'N/A'} CGPA</p>
                      <p className="text-xs text-slate-500">
                        Active Backlogs: {s.activeBacklogs ?? 0}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      {s.isPlaced ? (
                        <div>
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Placed
                          </span>
                          {s.placedPackageLPA && (
                            <p className="mt-1 text-xs text-slate-500">
                              {formatCTC(s.placedPackageLPA)}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          Unplaced
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {s.resume?.filename ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleViewResume(s.user?._id || s.user, s.resume.originalName)
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-royal-600 hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" /> Download PDF
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAccountStatus(s)}
                          className="btn-secondary px-2.5 py-1.5 text-xs"
                        >
                          {s.user?.isActive === false ? 'Activate' : 'Suspend'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(s)}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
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
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={`Student Profile — ${selectedStudent?.user?.name || ''}`}
        maxWidth="max-w-2xl"
      >
        {selectedStudent && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
              <div>
                <p className="text-xs text-slate-500">Roll Number</p>
                <p className="font-semibold">{selectedStudent.rollNumber}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Branch &amp; Passing Year</p>
                <p className="font-semibold">
                  {selectedStudent.branch} ({selectedStudent.passingYear})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">CGPA / Backlogs</p>
                <p className="font-semibold">
                  {selectedStudent.cgpa ?? 'N/A'} / {selectedStudent.activeBacklogs ?? 0} active
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">10th / 12th %</p>
                <p className="font-semibold">
                  {selectedStudent.tenthPercentage ?? 'N/A'}% /{' '}
                  {selectedStudent.twelfthPercentage ?? 'N/A'}%
                </p>
              </div>
            </div>

            {selectedStudent.skills?.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase text-slate-500">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStudent.skills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-md bg-royal-50 px-2.5 py-0.5 text-xs font-semibold text-royal-700"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-4 text-xs">
              {selectedStudent.linkedInUrl && (
                <a
                  href={selectedStudent.linkedInUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-royal-600 hover:underline"
                >
                  LinkedIn Profile &rarr;
                </a>
              )}
              {selectedStudent.githubUrl && (
                <a
                  href={selectedStudent.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-royal-600 hover:underline"
                >
                  GitHub Profile &rarr;
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

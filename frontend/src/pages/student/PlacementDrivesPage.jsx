import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, MapPin, Search } from 'lucide-react';
import { driveService } from '../../services/driveService';
import { useDebounce } from '../../hooks/useDebounce';
import { DRIVE_STATUSES } from '../../utils/constants';
import { formatCTC, formatDate, getErrorMessage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { CardGridSkeleton } from '../../components/common/Skeleton';

export default function PlacementDrivesPage() {
  const [drives, setDrives] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    setLoading(true);
    driveService
      .getAll({
        search: debouncedSearch || undefined,
        status: status || undefined,
        sort,
        page,
        limit: 9,
      })
      .then((res) => {
        setDrives(res.drives || []);
        setPagination(res.pagination || { total: 0, totalPages: 1 });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, status, sort, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Placement Drives</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Browse active and upcoming recruitment drives and check your automatic eligibility.
        </p>
      </div>

      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-4">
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
            placeholder="Search by role, company, or skill..."
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Drive Statuses</option>
          {DRIVE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="-createdAt">Newest First</option>
          <option value="-packageCTC">Highest CTC</option>
          <option value="applicationDeadline">Earliest Deadline</option>
        </select>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <EmptyState title="Unable to load placement drives" description={error} />
      ) : drives.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching placement drives"
          description="Try clearing your search or status filter."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {drives.map((drive) => (
              <div key={drive._id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-royal-600">
                        {drive.company?.name || 'Company'}
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                        {drive.jobRole}
                      </h2>
                    </div>
                    <StatusBadge status={drive.status} />
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {drive.jobLocation} &bull; <strong className="text-navy-900 dark:text-white">{formatCTC(drive.packageCTC)}</strong>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      Deadline: {formatDate(drive.applicationDeadline)}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Min CGPA: {drive.eligibility?.minCgpa ?? 0}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Max Backlogs: {drive.eligibility?.maxBacklogs ?? 0}
                    </span>
                    {(drive.eligibility?.eligibleBranches || []).slice(0, 3).map((b) => (
                      <span
                        key={b}
                        className="rounded-md bg-royal-50 px-2 py-0.5 text-[11px] font-medium text-royal-700 dark:bg-royal-950/60 dark:text-royal-300"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {drive.alreadyApplied ? (
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                      Applied
                    </span>
                  ) : drive.isEligible !== undefined ? (
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        drive.isEligible
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {drive.isEligible ? 'Eligible' : 'Not Eligible'}
                    </span>
                  ) : null}
                  <Link to={`/drives/${drive._id}`} className="btn-primary flex-1 text-xs">
                    View Details &amp; Eligibility
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Globe, MapPin, Search } from 'lucide-react';
import { companyService } from '../../services/companyService';
import { useDebounce } from '../../hooks/useDebounce';
import { getErrorMessage } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { CardGridSkeleton } from '../../components/common/Skeleton';

export default function CompanyDirectoryPage() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    setLoading(true);
    companyService
      .getAll({
        search: debouncedSearch || undefined,
        industry: industry || undefined,
        sort,
        page,
        limit: 9,
      })
      .then((res) => {
        setCompanies(res.companies || []);
        setPagination(res.pagination || { total: 0, totalPages: 1 });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, industry, sort, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Company Directory</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Explore recruiting organizations partnering with the placement cell.
        </p>
      </div>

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
            placeholder="Search company name or location..."
          />
        </div>
        <select
          value={industry}
          onChange={(e) => {
            setIndustry(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="">All Industries</option>
          <option value="Software & IT">Software &amp; IT</option>
          <option value="FinTech">FinTech</option>
          <option value="Consulting">Consulting</option>
          <option value="Core Engineering">Core Engineering</option>
          <option value="E-Commerce">E-Commerce</option>
          <option value="AI & Data">AI &amp; Data</option>
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="input-field"
        >
          <option value="name">Name (A-Z)</option>
          <option value="-createdAt">Recently Added</option>
        </select>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <EmptyState title="Unable to load companies" description={error} />
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies found"
          description="No companies match the active filters."
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => (
              <div key={c._id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-3.5">
                    {c.logoUrl ? (
                      <img
                        src={c.logoUrl}
                        alt={c.name}
                        className="h-12 w-12 rounded-xl border border-slate-200 object-contain p-1 bg-white"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-lg font-bold text-royal-700 dark:bg-royal-950/60 dark:text-royal-300">
                        {c.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {c.name}
                      </h2>
                      <p className="text-xs font-medium text-royal-600">{c.industry}</p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {c.location}
                    </span>
                    {c.website && (
                      <a
                        href={c.website}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-royal-600 hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5" />
                        Website
                      </a>
                    )}
                  </div>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <Link to={`/companies/${c._id}`} className="btn-secondary w-full text-xs">
                    View Company &amp; Drives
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

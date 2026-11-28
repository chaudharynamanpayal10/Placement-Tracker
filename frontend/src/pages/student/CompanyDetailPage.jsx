import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { companyService } from '../../services/companyService';
import { formatCTC, formatDate, getErrorMessage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';

export default function CompanyDetailPage() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    companyService
      .getById(id)
      .then((res) => {
        setCompany(res.company);
        setDrives(res.drives || []);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (error || !company) {
    return (
      <EmptyState
        title="Company not found"
        description={error || 'Unable to locate company details.'}
        action={
          <Link to="/companies" className="btn-primary">
            Back to Directory
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/companies"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Company Directory
      </Link>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-royal-50 text-2xl font-bold text-royal-700 dark:bg-royal-950/60 dark:text-royal-300">
              {company.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">
                {company.name}
              </h1>
              <p className="text-sm font-medium text-royal-600">{company.industry}</p>
            </div>
          </div>

          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <Globe className="h-4 w-4" />
              Visit Website
            </a>
          )}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {company.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-5 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" /> {company.location}
          </span>
          {company.hrContact?.email && (
            <span className="flex items-center gap-1.5">
              <Mail className="h-4 w-4" /> HR: {company.hrContact.name} ({company.hrContact.email})
            </span>
          )}
          {company.hrContact?.phone && (
            <span className="flex items-center gap-1.5">
              <Phone className="h-4 w-4" /> {company.hrContact.phone}
            </span>
          )}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 text-lg font-bold text-navy-900 dark:text-white">
          Placement Drives by {company.name}
        </h2>
        {drives.length === 0 ? (
          <p className="text-sm text-slate-500">No drives scheduled for this company yet.</p>
        ) : (
          <div className="space-y-3">
            {drives.map((d) => (
              <Link
                key={d._id}
                to={`/drives/${d._id}`}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-4 hover:border-royal-500/50 sm:flex-row sm:items-center dark:border-slate-800"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{d.jobRole}</span>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    CTC: {formatCTC(d.packageCTC)} &bull; Deadline: {formatDate(d.applicationDeadline)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-royal-600">Inspect Drive &rarr;</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

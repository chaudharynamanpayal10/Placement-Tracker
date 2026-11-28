import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Send,
  Users,
  XCircle,
} from 'lucide-react';
import { driveService } from '../../services/driveService';
import { applicationService } from '../../services/applicationService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../utils/constants';
import { formatCTC, formatDate, getErrorMessage } from '../../utils/formatters';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { Skeleton } from '../../components/common/Skeleton';

export default function PlacementDriveDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [drive, setDrive] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [applying, setApplying] = useState(false);

  const loadDriveData = useCallback(async () => {
    setLoading(true);
    try {
      const driveRes = await driveService.getById(id);
      setDrive(driveRes.drive);
      if (user?.role === ROLES.STUDENT) {
        const eligRes = await driveService.checkEligibility(id);
        setEligibility(eligRes);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, user?.role]);

  useEffect(() => {
    loadDriveData();
  }, [loadDriveData]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await applicationService.apply(id);
      toast.success('Application submitted successfully!');
      setConfirmOpen(false);
      await loadDriveData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !drive) {
    return (
      <EmptyState
        title="Placement drive not found"
        description={error || 'The requested drive does not exist.'}
        action={
          <Link to="/drives" className="btn-primary">
            Back to Drives
          </Link>
        }
      />
    );
  }

  const crit = drive.eligibility || {};

  return (
    <div className="space-y-6">
      <Link
        to="/drives"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Placement Drives
      </Link>

      <div className="card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sm font-bold text-royal-600">
                {drive.company?.name || 'Company'}
              </span>
              <StatusBadge status={drive.status} />
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-navy-900 sm:text-3xl dark:text-white">
              {drive.jobRole}
            </h1>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" />
                {drive.jobLocation}
              </span>
              <span className="font-semibold text-navy-900 dark:text-white">
                Package: {formatCTC(drive.packageCTC)}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-slate-400" />
                Vacancies: {drive.vacancies}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" />
                Drive Date: {formatDate(drive.driveDate)}
              </span>
            </div>
          </div>

          {user?.role === ROLES.STUDENT && eligibility && (
            <div className="shrink-0">
              {eligibility.alreadyApplied ? (
                <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                  Already Applied ({eligibility.applicationStatus || 'Submitted'})
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!eligibility.eligible}
                  onClick={() => setConfirmOpen(true)}
                  className="btn-primary px-6 py-3"
                >
                  <Send className="h-4 w-4" />
                  Apply for Drive
                </button>
              )}
            </div>
          )}
        </div>

        {/* Eligibility Checker Banner for Students */}
        {user?.role === ROLES.STUDENT && eligibility && (
          <div
            className={`mt-6 rounded-xl border p-5 ${
              eligibility.eligible
                ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/40'
                : 'border-rose-200 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-950/40'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {eligibility.eligible ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-600" />
              )}
              <h2
                className={`text-sm font-bold uppercase tracking-wider ${
                  eligibility.eligible
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-rose-800 dark:text-rose-300'
                }`}
              >
                {eligibility.eligible ? 'ELIGIBLE TO APPLY' : 'NOT ELIGIBLE'}
              </h2>
            </div>

            {!eligibility.eligible && Array.isArray(eligibility.reasons) && (
              <ul className="mt-2.5 list-disc space-y-1 pl-6 text-sm text-rose-700 dark:text-rose-300">
                {eligibility.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Job Details & Criteria Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Job Description
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {drive.jobDescription}
              </p>
            </div>

            {Array.isArray(drive.requiredSkills) && drive.requiredSkills.length > 0 && (
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Required Skills
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {drive.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-royal-50 px-3 py-1 text-xs font-semibold text-royal-700 dark:bg-royal-950/60 dark:text-royal-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(drive.selectionProcess) && drive.selectionProcess.length > 0 && (
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Selection Process
                </h3>
                <ol className="mt-2.5 flex flex-wrap gap-2">
                  {drive.selectionProcess.map((step, i) => (
                    <li
                      key={i}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {i + 1}. {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900 dark:text-white">
              Eligibility Criteria
            </h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Minimum CGPA</dt>
                <dd className="font-semibold">{crit.minCgpa ?? 0}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Max Active Backlogs</dt>
                <dd className="font-semibold">{crit.maxBacklogs ?? 0}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Min 10th %</dt>
                <dd className="font-semibold">{crit.minTenthPercentage ?? 0}%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Min 12th %</dt>
                <dd className="font-semibold">{crit.minTwelfthPercentage ?? 0}%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Passing Year</dt>
                <dd className="font-semibold">{crit.passingYear || 'Any'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Deadline</dt>
                <dd className="font-semibold text-rose-600">
                  {formatDate(drive.applicationDeadline)}
                </dd>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                <dt className="text-slate-500 mb-1.5">Eligible Branches</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {(crit.eligibleBranches || []).map((b) => (
                    <span
                      key={b}
                      className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-navy-900 shadow-sm dark:bg-slate-900 dark:text-slate-200"
                    >
                      {b}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleApply}
        variant="primary"
        loading={applying}
        title="Confirm Application"
        message={`Submit your application for ${drive.jobRole} at ${drive.company?.name || 'this company'}? Your current profile and resume will be shared with the Placement Officer.`}
        confirmText="Submit Application"
      />
    </div>
  );
}

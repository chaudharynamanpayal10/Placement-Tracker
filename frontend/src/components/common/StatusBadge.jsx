import { STATUS_BADGE_MAP } from '../../utils/constants';

export default function StatusBadge({ status, className = '' }) {
  const style =
    STATUS_BADGE_MAP[status] ||
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      {status}
    </span>
  );
}

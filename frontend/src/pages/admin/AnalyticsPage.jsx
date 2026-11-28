import { useEffect, useState } from 'react';
import { analyticsService } from '../../services/analyticsService';
import { getErrorMessage } from '../../utils/formatters';
import EmptyState from '../../components/common/EmptyState';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import {
  ApplicationStatusChart,
  CompanySelectionChart,
  DepartmentPlacementChart,
  PackageDistributionChart,
  YearWisePlacementChart,
} from '../../components/charts/PlacementCharts';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      analyticsService.getOverview(),
      analyticsService.getDepartmentWise(),
      analyticsService.getCompanyWise(),
    ])
      .then(([ovRes, deptRes, compRes]) => {
        setOverview(ovRes);
        setDepartments(deptRes.departments || []);
        setCompanies(compRes.companies || []);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CardGridSkeleton count={4} />;
  if (error) return <EmptyState title="Unable to load analytics" description={error} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">
          Placement Analytics &amp; Insights
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Dynamic multi-dimensional placement metrics computed directly from MongoDB records.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DepartmentPlacementChart data={departments} />
        <CompanySelectionChart data={companies} />
        <YearWisePlacementChart data={overview?.yearWiseStats || []} />
        <PackageDistributionChart data={overview?.packageDistribution || []} />
      </div>

      <ApplicationStatusChart data={overview?.applicationStatusDistribution || []} />
    </div>
  );
}

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import EmptyState from '../common/EmptyState';

const PIE_COLORS = ['#2563EB', '#4F46E5', '#F59E0B', '#06B6D4', '#10B981', '#EF4444', '#64748B', '#8B5CF6'];

function ChartCard({ title, subtitle, data, children }) {
  return (
    <div className="card p-5">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {!data || data.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No data available yet"
          description="Chart will populate dynamically once records are added."
        />
      ) : (
        <div className="h-72 w-full">{children}</div>
      )}
    </div>
  );
}

export function DepartmentPlacementChart({ data }) {
  return (
    <ChartCard
      title="Department-wise Placement"
      subtitle="Total vs placed students across departments"
      data={data}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="branch" fontSize={12} />
          <YAxis fontSize={12} allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Bar dataKey="totalStudents" name="Total Students" fill="#94A3B8" radius={[4, 4, 0, 0]} />
          <Bar dataKey="placedStudents" name="Placed" fill="#2563EB" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function CompanySelectionChart({ data }) {
  return (
    <ChartCard
      title="Company-wise Student Selections"
      subtitle="Offers extended per recruiting organization"
      data={data}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis type="number" fontSize={12} allowDecimals={false} />
          <YAxis dataKey="companyName" type="category" width={110} fontSize={12} />
          <Tooltip />
          <Bar dataKey="selectedCount" name="Selected" fill="#1D4ED8" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function YearWisePlacementChart({ data }) {
  return (
    <ChartCard
      title="Year-wise Placement Statistics"
      subtitle="Placement progression by graduation batch"
      data={data}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="year" fontSize={12} />
          <YAxis fontSize={12} allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="totalStudents"
            name="Total Students"
            stroke="#64748B"
            fill="#CBD5E1"
            fillOpacity={0.35}
          />
          <Area
            type="monotone"
            dataKey="placedStudents"
            name="Placed Students"
            stroke="#2563EB"
            fill="#3B82F6"
            fillOpacity={0.35}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function PackageDistributionChart({ data }) {
  return (
    <ChartCard
      title="Package Distribution (LPA)"
      subtitle="Active drives & offers grouped by CTC bracket"
      data={data}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis dataKey="range" fontSize={12} />
          <YAxis fontSize={12} allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" name="Drives / Offers" fill="#0F2557" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ApplicationStatusChart({ data }) {
  return (
    <ChartCard
      title="Application Status Distribution"
      subtitle="Breakdown across recruitment pipeline stages"
      data={data}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={88}
            paddingAngle={2}
          >
            {(data || []).map((entry, idx) => (
              <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

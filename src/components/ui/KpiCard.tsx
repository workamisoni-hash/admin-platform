import { type ComponentType } from "react";

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: ComponentType<{ size?: number; className?: string }>;
  color?: string;
  trend?: { value: number; label: string };
}

export default function KpiCard({ title, value, icon: Icon, color = "primary", trend }: KpiCardProps) {
  return (
    <div className="card">
      <div className="card-body">
        <div className="d-flex align-items-center">
          <div className={`me-3 p-2 rounded bg-${color}-lt`}>
            <Icon size={24} className={`text-${color}`} />
          </div>
          <div className="flex-fill">
            <div className="text-muted" style={{ fontSize: 12 }}>{title}</div>
            <div className="h3 mb-0 fw-bold">{value}</div>
          </div>
        </div>
        {trend && (
          <div className="mt-2" style={{ fontSize: 12 }}>
            <span className={`text-${trend.value >= 0 ? "success" : "danger"} fw-semibold`}>
              {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}%
            </span>
            <span className="text-muted ms-1">{trend.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}

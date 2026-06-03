interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
}

export default function PageHeader({ title, subtitle, actions, breadcrumbs }: PageHeaderProps) {
  return (
    <div className="page-header d-print-none mb-2" style={{ padding: "2px 0" }}>
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <div>
          {breadcrumbs && (
            <ol className="breadcrumb mb-0.5" style={{ fontSize: 11, opacity: 0.8 }}>
              <li className="breadcrumb-item"><a href="/admin">Home</a></li>
              {breadcrumbs.map((b, i) => (
                <li key={i} className={`breadcrumb-item${i === breadcrumbs.length - 1 ? " active" : ""}`}>
                  {b.href && i < breadcrumbs.length - 1 ? <a href={b.href}>{b.label}</a> : b.label}
                </li>
              ))}
            </ol>
          )}
          <h3 className="page-title mb-0" style={{ fontSize: "1.25rem", fontWeight: 700, letterSpacing: "-0.3px" }}>{title}</h3>
          {subtitle && <div className="text-muted mt-0.5" style={{ fontSize: 12 }}>{subtitle}</div>}
        </div>
        {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}

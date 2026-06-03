const STATUS_COLORS: Record<string, string> = {
  active: "success", inactive: "secondary", draft: "warning",
  published: "success", pending: "warning", connected: "success",
  failed: "danger", new: "primary", open: "info", closed: "secondary",
  converted: "success", lost: "danger", assigned: "warning",
  applied: "primary", interview: "info", hired: "success", rejected: "danger",
  ssl_missing: "danger", dns_pending: "warning", propagation_pending: "warning",
};

export default function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status?.toLowerCase()] ?? "secondary";
  return (
    <span className={`badge bg-${color}-lt text-${color}`} style={{ textTransform: "capitalize" }}>
      {status?.replace(/_/g, " ")}
    </span>
  );
}

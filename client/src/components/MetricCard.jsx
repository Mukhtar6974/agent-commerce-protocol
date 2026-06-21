export function MetricCard({ label, value, detail, icon: Icon, accent = "blue" }) {
  return <article className="metric-card">
    <div className={`metric-icon ${accent}`}>{Icon && <Icon size={18} />}</div>
    <span>{label}</span><strong>{value}</strong><small>{detail}</small>
  </article>;
}


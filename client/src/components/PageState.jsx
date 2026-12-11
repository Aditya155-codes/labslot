export function Loading({ label = 'Loading' }) {
  return <div className="page-state" role="status"><span className="spinner" />{label}…</div>
}

export function ErrorMessage({ children }) {
  if (!children) return null
  return <div className="alert alert-error" role="alert">{children}</div>
}

export function EmptyState({ title, detail }) {
  return <div className="empty-state"><span className="empty-icon">◇</span><h3>{title}</h3><p>{detail}</p></div>
}

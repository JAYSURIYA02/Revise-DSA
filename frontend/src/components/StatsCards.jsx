export default function StatsCards({
  totalCount,
  pendingCount,
  highConfidenceCount,
  activeFilter,
  onSelectFilter,
}) {
  return (
    <section className="stats-grid" aria-label="Dashboard summary">
      <button
        type="button"
        className={`stat-card stat-total ${activeFilter === 'all' ? 'is-selected' : ''}`}
        onClick={() => onSelectFilter('all')}
      >
        <div className="stat-header">
          <span className="stat-label">Total Problems</span>
          <span className="stat-icon stat-icon-indigo" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 6h16M4 12h16M4 18h10"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </div>
        <div className="stat-value">{totalCount}</div>
        <div className="stat-subtext">Tracked in your revision list</div>
      </button>

      <button
        type="button"
        className={`stat-card stat-pending ${activeFilter === 'pending' ? 'is-selected' : ''}`}
        onClick={() => onSelectFilter(activeFilter === 'pending' ? 'all' : 'pending')}
      >
        <div className="stat-header">
          <span className="stat-label">Pending Revisions</span>
          <span className="stat-icon stat-icon-amber" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
              <path
                d="M12 7v5l3 2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
        <div className={`stat-value ${pendingCount > 0 ? 'value-amber' : ''}`}>
          {pendingCount}
        </div>
        <div className="stat-subtext">
          {pendingCount === 0 ? 'All caught up for today' : 'Due today or overdue'}
        </div>
      </button>

      <button
        type="button"
        className={`stat-card stat-high ${activeFilter === 'high' ? 'is-selected' : ''}`}
        onClick={() => onSelectFilter(activeFilter === 'high' ? 'all' : 'high')}
      >
        <div className="stat-header">
          <span className="stat-label">High-Confidence</span>
          <span className="stat-icon stat-icon-emerald" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="m5 12 4.5 4.5L19 7"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
        <div className="stat-value value-emerald">{highConfidenceCount}</div>
        <div className="stat-subtext">Scheduled every 7 days</div>
      </button>
    </section>
  );
}

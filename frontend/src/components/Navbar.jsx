export default function Navbar({
  activeFilter,
  onFilterChange,
  totalCount,
  pendingCount,
  onAddClick,
}) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a
          href="#top"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            onFilterChange('all');
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4V1L8 5l4 4V6a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="brand-name">ReviseDSA</span>
        </a>

        <nav className="nav-links" aria-label="Problem views">
          <button
            type="button"
            className={`nav-link ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => onFilterChange('all')}
          >
            All Problems
            <span className="nav-count">{totalCount}</span>
          </button>
          <button
            type="button"
            className={`nav-link ${activeFilter === 'pending' ? 'active' : ''}`}
            onClick={() => onFilterChange('pending')}
          >
            Due Revisions
            <span className={`nav-count ${pendingCount > 0 ? 'alert' : ''}`}>
              {pendingCount}
            </span>
          </button>
        </nav>

        <button type="button" className="btn btn-primary" onClick={onAddClick}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          Add Problem
        </button>
      </div>
    </header>
  );
}

import { formatDisplayDate, getRevisionStatus } from '../utils/dateUtils.js';

function getSafeExternalUrl(url) {
  return /^https?:\/\//i.test(url) ? url : '#';
}

export default function ProblemsTable({
  problems,
  totalProblemsCount,
  activeFilter,
  searchQuery,
  onSearchChange,
  onClearFilters,
  onAddClick,
  onEdit,
  onDelete,
  onMarkRevised,
  onConfidenceChange,
  busyProblemId,
}) {
  const headingByFilter = {
    all: 'All Problems',
    pending: 'Pending Revisions',
    high: 'High-Confidence Problems',
  };

  return (
    <section className="panel" aria-label="Problems list">
      <div className="panel-toolbar">
        <div className="panel-title-group">
          <h2 className="panel-title">{headingByFilter[activeFilter] || 'Problems'}</h2>
          <span className="panel-count">
            {problems.length} {problems.length === 1 ? 'problem' : 'problems'}
          </span>
        </div>

        <div className="toolbar-actions">
          <div className="search-wrap">
            <svg
              className="search-icon"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path
                d="m20 20-3.5-3.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="search"
              className="search-input"
              placeholder="Search name or topic..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search problems by name or topic"
            />
          </div>

          {(activeFilter !== 'all' || searchQuery.trim()) && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {problems.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          {totalProblemsCount === 0 ? (
            <>
              <h3>No problems tracked yet</h3>
              <p>Add your first LeetCode problem to start automatic revision scheduling.</p>
              <button type="button" className="btn btn-primary" onClick={onAddClick}>
                Add Your First Problem
              </button>
            </>
          ) : (
            <>
              <h3>No matching problems</h3>
              <p>Try clearing your search or switching back to all problems.</p>
              <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
                Show All Problems
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="problems-table">
            <thead>
              <tr>
                <th>Problem</th>
                <th>Topic</th>
                <th>Difficulty</th>
                <th>Confidence</th>
                <th>Next Revision</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {problems.map((problem) => {
                const status = getRevisionStatus(problem.next_revision_date);
                const isBusy = busyProblemId === problem.id;
                const rowClass =
                  status.kind === 'overdue'
                    ? 'row-overdue'
                    : status.kind === 'due'
                      ? 'row-due'
                      : '';

                return (
                  <tr key={problem.id} className={rowClass}>
                    <td className="col-problem">
                      <a
                        href={getSafeExternalUrl(problem.leetcode_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="problem-link"
                      >
                        <span>{problem.name}</span>
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M14 4h6v6M10 14 20 4M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </a>
                      {problem.notes && (
                        <p className="problem-note" title={problem.notes}>
                          {problem.notes}
                        </p>
                      )}
                    </td>

                    <td>
                      <span className="topic-pill">{problem.topic}</span>
                    </td>

                    <td>
                      <span className={`badge badge-difficulty-${problem.difficulty.toLowerCase()}`}>
                        {problem.difficulty}
                      </span>
                    </td>

                    <td>
                      <div className="confidence-select-wrap">
                        <select
                          className={`confidence-select badge-confidence-${problem.confidence.toLowerCase()}`}
                          value={problem.confidence}
                          onChange={(e) => onConfidenceChange(problem.id, e.target.value)}
                          disabled={isBusy}
                          aria-label={`Update confidence for ${problem.name}`}
                          title="Changing confidence recalculates next revision date"
                        >
                          <option value="Low">Low (1d)</option>
                          <option value="Medium">Medium (3d)</option>
                          <option value="High">High (7d)</option>
                        </select>
                      </div>
                    </td>

                    <td>
                      <div className="revision-cell">
                        <span className="revision-date">
                          {formatDisplayDate(problem.next_revision_date)}
                        </span>
                        <span className={`status-chip status-${status.kind}`}>
                          {status.label}
                        </span>
                        {problem.last_revised_at && (
                          <span className="last-revised">
                            Revised {formatDisplayDate(problem.last_revised_at)}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="col-actions">
                      <div className="action-buttons">
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            status.kind === 'overdue' || status.kind === 'due'
                              ? 'btn-revise-active'
                              : 'btn-secondary'
                          }`}
                          onClick={() => onMarkRevised(problem)}
                          disabled={isBusy}
                          title={`Mark as revised today (+${
                            problem.confidence === 'Low'
                              ? 1
                              : problem.confidence === 'Medium'
                                ? 3
                                : 7
                          } days)`}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="m5 12 4.5 4.5L19 7"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          Revised
                        </button>

                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => onEdit(problem)}
                          disabled={isBusy}
                          title="Edit problem"
                          aria-label={`Edit ${problem.name}`}
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>

                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          onClick={() => onDelete(problem)}
                          disabled={isBusy}
                          title="Delete problem"
                          aria-label={`Delete ${problem.name}`}
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6M10 11v6M14 11v6"
                              stroke="currentColor"
                              strokeWidth="1.9"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

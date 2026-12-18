export const CONFIDENCE_INTERVALS = {
  Low: 1,
  Medium: 3,
  High: 7,
};

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateOnly(dateString) {
  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function getRevisionStatus(nextRevisionDate) {
  if (!nextRevisionDate) {
    return { kind: 'upcoming', label: 'Scheduled', diffDays: 0 };
  }

  const normalized = nextRevisionDate.slice(0, 10);
  const today = parseDateOnly(getTodayDateString());
  const target = parseDateOnly(normalized);
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      kind: 'overdue',
      label: overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`,
      diffDays,
    };
  }

  if (diffDays === 0) {
    return {
      kind: 'due',
      label: 'Due today',
      diffDays: 0,
    };
  }

  return {
    kind: 'upcoming',
    label: diffDays === 1 ? 'In 1 day' : `In ${diffDays} days`,
    diffDays,
  };
}

export function isDueOrOverdue(nextRevisionDate) {
  if (!nextRevisionDate) return false;
  return nextRevisionDate.slice(0, 10) <= getTodayDateString();
}

export function formatDisplayDate(dateString) {
  if (!dateString) return '—';
  const date = parseDateOnly(dateString);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

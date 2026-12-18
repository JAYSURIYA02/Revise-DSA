export const CONFIDENCE_INTERVAL_DAYS = {
  Low: 1,
  Medium: 3,
  High: 7,
};

// Format a Date object as 'YYYY-MM-DD' using local calendar values (avoids UTC shifts)
export function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateString() {
  return formatLocalDate(new Date());
}

export function calculateNextRevisionDate(confidence, baseDate = new Date()) {
  const daysToAdd = CONFIDENCE_INTERVAL_DAYS[confidence];
  if (!daysToAdd) {
    throw new Error(`Invalid confidence level: ${confidence}`);
  }

  const nextDate = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate()
  );
  nextDate.setDate(nextDate.getDate() + daysToAdd);
  return formatLocalDate(nextDate);
}

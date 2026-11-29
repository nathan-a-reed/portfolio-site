const monthYear = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatYearMonth(value: string): string {
  const [year, month] = value.split('-').map(Number);
  if (year === undefined || month === undefined) throw new Error(`Not a YYYY-MM value: ${value}`);
  return monthYear.format(Date.UTC(year, month - 1, 1));
}

/** Formats a `YYYY-MM` range for display, such as `Feb 2024 – present`. */
export function formatPeriod(start: string, end: string): string {
  return `${formatYearMonth(start)} – ${end === 'present' ? 'present' : formatYearMonth(end)}`;
}

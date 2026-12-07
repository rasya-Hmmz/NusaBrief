/**
 * Neutralizes CSV Formula Injection (CWE-1236) before exporting user-facing CSV files.
 * Numeric values pass through unquoted; strings starting with spreadsheet formula triggers
 * (=, +, -, @, tab, CR) are prefixed with a single quote and safely CSV-escaped.
 */
export function safeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }
  const trimmed = String(value).replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

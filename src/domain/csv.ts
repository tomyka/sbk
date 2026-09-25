type Cell = string | number | null | undefined;

// Semicolon separator and BOM so Lithuanian Excel opens the file correctly.
const SEP = ';';

function cell(value: Cell): string {
  if (value === null || value === undefined) return '';
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(header: readonly string[], rows: readonly (readonly Cell[])[]): string {
  return '﻿' + [header, ...rows].map((row) => row.map(cell).join(SEP) + '\r\n').join('');
}

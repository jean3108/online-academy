/** Sérialisation CSV (RFC 4180) avec neutralisation des formules de tableur (injection CSV). */
export function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : value instanceof Date ? value.toISOString() : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  const lines = [header, ...rows].map((row) => row.map(csvCell).join(","));
  // BOM pour qu'Excel détecte l'UTF-8.
  return "﻿" + lines.join("\r\n") + "\r\n";
}

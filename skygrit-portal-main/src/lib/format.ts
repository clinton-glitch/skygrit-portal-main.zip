export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export function ago(iso: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

/* A leading =, +, - or @ makes spreadsheets run the cell as a formula, so those are escaped. */
const cell = (v: unknown) => {
  const s = String(v ?? "");
  const safe = /^[=+\-@\t\r]/.test(s) && s !== "-" && !/^[+-]?[\d.,]+%?$/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function downloadCsv(name: string, header: string[], rows: unknown[][]) {
  const csv = "\ufeff" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface Range { from: string; to: string }
export const inRange = (date: string, r: Range) => (!r.from || date.slice(0, 10) >= r.from) && (!r.to || date.slice(0, 10) <= r.to);

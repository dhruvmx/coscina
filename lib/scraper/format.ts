import type { Row } from "@/lib/schema";
export function csv(rows: Row[]) {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  return [
    keys.map(cell).join(","),
    ...rows.map((r) => keys.map((k) => cell(r[k])).join(",")),
  ].join("\r\n");
}
export function markdown(rows: Row[]) {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const esc = (v: unknown) =>
    String(v ?? "")
      .replaceAll("|", "\\|")
      .replaceAll("\n", " ");
  return [
    "| " + keys.join(" | ") + " |",
    "| " + keys.map(() => "---").join(" | ") + " |",
    ...rows.map((r) => "| " + keys.map((k) => esc(r[k])).join(" | ") + " |"),
  ].join("\n");
}

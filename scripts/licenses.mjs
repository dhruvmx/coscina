import fs from "node:fs";
const lock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
const rows = Object.entries(lock.packages)
  .filter(([p]) => p)
  .map(([path, p]) => ({
    name: path.split("node_modules/").at(-1),
    version: p.version,
    license: p.license || "UNKNOWN",
    dev: !!p.dev,
  }));
const copyleft = rows.filter((r) =>
  /(^|[^A-Z])(A?GPL|LGPL|MPL|EPL)/i.test(r.license),
);
const unknown = rows.filter((r) => r.license === "UNKNOWN");
fs.writeFileSync(
  "LICENSE-AUDIT.json",
  JSON.stringify(
    {
      generated: new Date().toISOString(),
      packages: rows.length,
      copyleft,
      unknown,
      rows,
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify(
    {
      packages: rows.length,
      copyleft: copyleft.length,
      unknown: unknown.length,
      licenses: [...new Set(rows.map((r) => r.license))],
    },
    null,
    2,
  ),
);
if (unknown.length) process.exitCode = 1;
// Copyleft findings are flagged explicitly in LICENSE-AUDIT.json and HANDOFF.md.

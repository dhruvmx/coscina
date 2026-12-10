import fs from "node:fs";
import path from "node:path";
const skip = new Set([
  "node_modules",
  ".next",
  ".git",
  ".vercel",
  "evidence",
  "test-results",
  "playwright-report",
  ".taste-skill",
]);
const files = [];
function walk(dir = "") {
  for (const f of fs.readdirSync(dir || ".", { withFileTypes: true })) {
    if (
      skip.has(f.name) ||
      f.name.startsWith(".env") ||
      f.name.endsWith(".tsbuildinfo")
    )
      continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else
      files.push({
        file: p.replaceAll("\\", "/"),
        data: fs.readFileSync(p).toString("base64"),
        encoding: "base64",
      });
  }
}
walk();
process.stdout.write(JSON.stringify(files));

type Group = {
  agents: string[];
  rules: { allow: boolean; path: string }[];
  delay: number;
};
export function robotsPolicy(text: string, target: URL, agent = "Coscina") {
  const groups: Group[] = [];
  let g: Group = { agents: [], rules: [], delay: 0 };
  let directives = false;
  for (const line of text.split(/\r?\n/)) {
    const cleaned = line.replace(/#.*$/, "").trim();
    const i = cleaned.indexOf(":");
    if (i < 0) continue;
    const key = cleaned.slice(0, i).toLowerCase();
    const value = cleaned.slice(i + 1).trim();
    if (key === "user-agent") {
      if (directives) {
        groups.push(g);
        g = { agents: [], rules: [], delay: 0 };
        directives = false;
      }
      if (value) g.agents.push(value.toLowerCase());
    } else if (g.agents.length) {
      directives = true;
      if ((key === "allow" || key === "disallow") && value)
        g.rules.push({ allow: key === "allow", path: value });
      if (key === "crawl-delay") {
        const n = Number(value);
        g.delay = Number.isFinite(n) && n >= 0 ? n : 60;
      }
    }
  }
  if (g.agents.length) groups.push(g);
  const specific = groups.filter((x) =>
    x.agents.some((a) => a !== "*" && agent.toLowerCase().includes(a)),
  );
  const specificity = Math.max(
    0,
    ...specific.flatMap((x) =>
      x.agents
        .filter((a) => agent.toLowerCase().includes(a))
        .map((a) => a.length),
    ),
  );
  const selected = specific.length
    ? specific.filter((x) =>
        x.agents.some(
          (a) => a.length === specificity && agent.toLowerCase().includes(a),
        ),
      )
    : groups.filter((x) => x.agents.includes("*"));
  let best = -1;
  let allowed = true;
  const path = normalize(target.pathname + target.search);
  for (const rule of selected.flatMap((x) => x.rules)) {
    const p = normalize(rule.path);
    const anchored = p.endsWith("$");
    const regex =
      "^" +
      (anchored ? p.slice(0, -1) : p)
        .split("*")
        .map((s) => s.replace(/[.$+?^{}()|[\]\\]/g, "\\$&"))
        .join(".*") +
      (anchored ? "$" : "");
    if (new RegExp(regex).test(path)) {
      const len = Buffer.byteLength(p.replace(/[\*$]/g, ""));
      if (len > best || (len === best && rule.allow)) {
        best = len;
        allowed = rule.allow;
      }
    }
  }
  return {
    allowed,
    delaySeconds: Math.max(2, ...selected.map((x) => x.delay)),
  };
}
function normalize(s: string) {
  return s
    .replace(/[^\x00-\x7f]/gu, (c) => encodeURIComponent(c))
    .replace(/%[0-9a-f]{2}/gi, (m) => {
      const c = String.fromCharCode(parseInt(m.slice(1), 16));
      return /[A-Za-z0-9._~-]/.test(c) ? c : m.toUpperCase();
    });
}

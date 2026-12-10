"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  BookOpen,
  Braces,
  Check,
  ChevronDown,
  Code2,
  Copy,
  ExternalLink,
  FileJson,
  FolderOpen,
  Globe2,
  History,
  Layers3,
  Loader2,
  LockKeyhole,
  LogOut,
  PanelLeftClose,
  Play,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  X,
} from "lucide-react";
import { Brand, Mark } from "./brand";
import { Footer } from "./footer";
import { browserAuth } from "@/lib/auth/client";
import { csv } from "@/lib/scraper/format";
import type { ExtractionResult, Field } from "@/lib/schema";
type Template = "products" | "papers" | "jobs" | "docs";
type Saved = {
  id: string;
  url: string;
  prompt: string;
  schema: unknown;
  template: string;
  redact: boolean;
};
const templates: {
  id: Template;
  name: string;
  description: string;
  fields: Field[];
  prompt: string;
}[] = [
  {
    id: "products",
    name: "Product catalog",
    description: "Names, prices & descriptions",
    fields: [
      { name: "name", type: "string" },
      { name: "price", type: "number" },
      { name: "description", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt: "Extract each product with its name, price, description and URL.",
  },
  {
    id: "papers",
    name: "Research papers",
    description: "Titles, authors & sources",
    fields: [
      { name: "title", type: "string" },
      { name: "authors", type: "string" },
      { name: "date", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt:
      "Extract the paper title, authors, publication date and source URL.",
  },
  {
    id: "jobs",
    name: "Job listings",
    description: "Roles, companies & locations",
    fields: [
      { name: "title", type: "string" },
      { name: "company", type: "string" },
      { name: "location", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt: "Extract each role, hiring company, location and application URL.",
  },
  {
    id: "docs",
    name: "Documentation",
    description: "Clean, readable Markdown",
    fields: [
      { name: "title", type: "string" },
      { name: "description", type: "string" },
      { name: "url", type: "string" },
    ],
    prompt: "Extract the documentation title, main content and canonical URL.",
  },
];
export function Workbench({
  email,
  saved = [],
}: {
  email?: string;
  saved?: Saved[];
}) {
  const router = useRouter();
  const [template, setTemplate] = useState<Template>("products");
  const [fields, setFields] = useState<Field[]>(templates[0].fields);
  const [prompt, setPrompt] = useState(templates[0].prompt);
  const [url, setUrl] = useState("https://demo.coscina.test/catalog");
  const [mode, setMode] = useState<"demo" | "live">("demo");
  const [redact, setRedact] = useState(true);
  const [attest, setAttest] = useState(false);
  const [format, setFormat] = useState<"JSON" | "CSV" | "Markdown">("JSON");
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [panel, setPanel] = useState<"api" | "recipes" | "help" | null>(null);
  const [language, setLanguage] = useState("cURL");
  const [schemaMode, setSchemaMode] = useState<"visual" | "json">("visual");
  const [schemaText, setSchemaText] = useState("");
  const urlRef = useRef<HTMLInputElement>(null);
  const runRef = useRef<() => void>(() => {});
  const payload = { url, prompt, fields, redact, attest, template };
  const output = result
    ? format === "JSON"
      ? JSON.stringify(result.data, null, 2)
      : format === "CSV"
        ? csv(result.data)
        : result.markdown
    : "";
  function selectTemplate(id: Template) {
    const t = templates.find((t) => t.id === id)!;
    setTemplate(id);
    setFields(t.fields.map((f) => ({ ...f })));
    setPrompt(t.prompt);
    setResult(null);
    setError("");
    setUrl(mode === "demo" ? `https://demo.coscina.test/${id}` : url);
  }
  function notify(message: string) {
    setToast(message);
  }
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!panel) return;
    const previous = document.activeElement;
    const dialog = document.querySelector('[role="dialog"]');
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialog) return;
      const nodes = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href], input, textarea, select",
        ),
      );
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", key);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = oldOverflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [panel]);
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        urlRef.current?.focus();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        runRef.current();
      }
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  async function run() {
    if (busy) return;
    if (!attest) {
      setError("Confirm your right to access the source before extracting.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        mode === "demo" ? "/api/demo" : "/api/extract",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();
      if (!response.ok) throw Error(data.error || "Extraction failed.");
      setResult(data);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Something went wrong. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    runRef.current = () => {
      void run();
    };
  });
  async function save() {
    if (!email) {
      router.push("/sign-in");
      return;
    }
    try {
      const r = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw Error(j.error);
      notify("Recipe saved to your workspace.");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Could not save recipe.");
    }
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      notify("Copied to clipboard.");
    } catch {
      notify("Clipboard unavailable. Use Download instead.");
    }
  }
  function download() {
    if (!result) return;
    const blob = new Blob([output], {
      type:
        format === "JSON"
          ? "application/json"
          : format === "CSV"
            ? "text/csv"
            : "text/markdown",
    });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `coscina-${template}.${format === "JSON" ? "json" : format === "CSV" ? "csv" : "md"}`;
    a.click();
    URL.revokeObjectURL(href);
    notify("Export downloaded.");
  }
  function updateField(i: number, change: Partial<Field>) {
    setFields(fields.map((f, j) => (i === j ? { ...f, ...change } : f)));
  }
  const endpoint =
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://YOUR_DEPLOYMENT") +
    (mode === "demo" ? "/api/demo" : "/api/extract");
  const body = JSON.stringify({ ...payload, attest: true }, null, 2);
  const snippet =
    language === "cURL"
      ? `curl '${endpoint}' \\\n  -X POST \\\n  -H 'Content-Type: application/json' \\\n${mode === "live" ? "  -H 'Cookie: YOUR_AUTHENTICATED_SESSION_COOKIE' \\\n" : ""}  --data '${body.replaceAll("'", "'\\''")}'`
      : language === "TypeScript"
        ? `const response = await fetch(${JSON.stringify(endpoint)}, {\n  method: 'POST',\n  credentials: 'include', // same-origin authenticated session\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify(${body})\n});\nif (!response.ok) throw new Error(await response.text());\nconst result = await response.json();`
        : `import requests\n\n# Live requests require your authenticated session cookies.\nsession = requests.Session()\nresponse = session.post(\n    ${JSON.stringify(endpoint)},\n    json=${JSON.stringify(
            { ...payload, attest: true },
            null,
            4,
          )
            .replace(/\btrue\b/g, "True")
            .replace(
              /\bfalse\b/g,
              "False",
            )},\n    timeout=60,\n)\nresponse.raise_for_status()\nprint(response.json())`;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <button className="workspace" onClick={() => setPanel("recipes")}>
          <span className="workspace-avatar">
            {email ? email[0].toUpperCase() : "P"}
          </span>
          <span>
            {email ? "Your workspace" : "Personal workspace"}
            <small>{email ? "Free plan" : "Demo workspace"}</small>
          </span>
          <ChevronDown size={14} />
        </button>
        <div className="nav-group-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace">
          <Link className="active" href={email ? "/dashboard" : "/"}>
            <SlidersHorizontal size={17} />
            Workbench<span className="keycap">⌘ K</span>
          </Link>
          <button onClick={() => setPanel("recipes")}>
            <FolderOpen size={17} />
            Saved recipes<span className="nav-count">{saved.length}</span>
          </button>
          <button onClick={() => setPanel("api")}>
            <Code2 size={17} />
            API playground
            <ExternalLink size={13} />
          </button>
        </nav>
        <div className="sidebar-divider" />
        <div className="nav-group-label">START WITH A TEMPLATE</div>
        <div className="template-nav">
          {templates.map((t) => (
            <button
              key={t.id}
              className={template === t.id ? "selected" : ""}
              onClick={() => selectTemplate(t.id)}
            >
              <span className="template-dot" />
              {t.name}
            </button>
          ))}
        </div>
        <div className="sidebar-bottom">
          <div className="safety-card">
            <ShieldCheck size={19} />
            <strong>Good data. Good manners.</strong>
            <p>
              Public pages. Publisher rules.
              <br />A smaller footprint.
            </p>
            <Link href="/bot-info">
              Our extraction policy <ArrowRight size={13} />
            </Link>
          </div>
          <button className="help-button" onClick={() => setPanel("help")}>
            <BookOpen size={17} />
            Quick start guide
          </button>
          {email ? (
            <button
              className="account"
              onClick={async () => {
                await browserAuth()?.auth.signOut();
                router.push("/");
                router.refresh();
              }}
            >
              <span className="workspace-avatar">{email[0].toUpperCase()}</span>
              <span>
                {email.split("@")[0]}
                <small>Sign out</small>
              </span>
              <LogOut size={16} />
            </button>
          ) : (
            <Link className="account" href="/sign-in">
              <span className="workspace-avatar">
                <LockKeyhole size={15} />
              </span>
              <span>
                Keep your work<small>Sign in to your workspace</small>
              </span>
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <PanelLeftClose size={17} />
            <span className="slash">/</span>
            <span>Workspace</span>
            <span className="slash">/</span>
            <strong>Workbench</strong>
          </div>
          <div className="top-actions">
            <Link href="/docs">
              <BookOpen size={15} />
              Documentation
            </Link>
            <span className="environment">
              <span />
              Free workspace
            </span>
            {!email && (
              <Link className="sign-in-link" href="/sign-in">
                Sign in <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </header>
        <main id="main" className="work-main">
          <div className="heading-row">
            <div>
              <div className="eyebrow">
                <span className="tiny-square" />
                THE EXTRACTION WORKBENCH
              </div>
              <h1>Web data, with structure.</h1>
              <p className="subtitle">
                Tell us what matters. Leave the noise behind.
              </p>
            </div>
            <button
              className="secondary api-button"
              onClick={() => setPanel("api")}
            >
              <Terminal size={16} />
              Get API code
            </button>
          </div>
          <div className="demo-banner">
            <div className="demo-banner-icon">
              <Play size={14} fill="currentColor" />
            </div>
            <div>
              <strong>
                {mode === "demo"
                  ? "A real workbench. A ready-to-run demo."
                  : "Your live extraction workspace."}
              </strong>
              <span>
                {mode === "demo"
                  ? "Explore a bundled catalog — no account or API key needed."
                  : "Public HTTPS pages only. Publisher rules are enforced."}
              </span>
            </div>
            <button
              onClick={() => {
                setMode(mode === "demo" ? "live" : "demo");
                setUrl(
                  mode === "demo" ? "" : "https://demo.coscina.test/catalog",
                );
                setResult(null);
                setError("");
              }}
            >
              {mode === "demo" ? "Use a live URL" : "Return to demo"}
              <ArrowRight size={15} />
            </button>
          </div>
          <div className="work-grid">
            <section
              className="config-panel"
              aria-label="Extraction configuration"
            >
              <div className="panel-heading">
                <span>
                  <SlidersHorizontal size={16} />
                  Configure extraction
                </span>
                <span className="step-label">01 — INPUT</span>
              </div>
              <div className="config-body">
                <div className="label-row">
                  <label htmlFor="target-url">Source URL</label>
                  <span
                    className={"badge " + (mode === "demo" ? "demo" : "live")}
                  >
                    {mode === "demo" ? "DEMO SOURCE" : "LIVE SOURCE"}
                  </span>
                </div>
                <div className="url-input">
                  <Globe2 size={17} />
                  <input
                    id="target-url"
                    ref={urlRef}
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com/products"
                  />
                  <kbd>⌘ K</kbd>
                </div>
                <p className="field-hint">
                  {mode === "demo"
                    ? "Local fixture · no requests are sent to this address"
                    : "One public page · HTTPS required · no redirects"}
                </p>
                <div className="label-row prompt-label">
                  <label htmlFor="extraction-prompt">
                    What would you like to extract?
                  </label>
                  <span className="muted-icon">
                    <Layers3 size={14} />
                  </span>
                </div>
                <textarea
                  id="extraction-prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  maxLength={1000}
                  rows={3}
                />
                <div className="prompt-caption">
                  <span>
                    {mode === "demo"
                      ? "Demo uses the schema below to parse a local fixture."
                      : "Model-assisted when configured; structured HTML otherwise."}
                  </span>
                  <span>{prompt.length}/1000</span>
                </div>
                <div className="schema-heading">
                  <div>
                    <label>Output schema</label>
                    <span className="count-chip">{fields.length} fields</span>
                  </div>
                  <div className="schema-switch">
                    <button
                      className={schemaMode === "visual" ? "chosen" : ""}
                      onClick={() => setSchemaMode("visual")}
                    >
                      Visual
                    </button>
                    <button
                      className={schemaMode === "json" ? "chosen" : ""}
                      onClick={() => {
                        setSchemaText(
                          JSON.stringify(
                            {
                              type: "object",
                              properties: Object.fromEntries(
                                fields.map((f) => [
                                  f.name,
                                  {
                                    type: f.type,
                                    ...(f.selector
                                      ? { "x-selector": f.selector }
                                      : {}),
                                  },
                                ]),
                              ),
                            },
                            null,
                            2,
                          ),
                        );
                        setSchemaMode("json");
                      }}
                    >
                      JSON
                    </button>
                  </div>
                </div>
                {schemaMode === "visual" ? (
                  <div className="schema-fields">
                    <div className="schema-table-head">
                      <span>FIELD NAME</span>
                      <span>TYPE</span>
                      <span />
                    </div>
                    {fields.map((f, i) => (
                      <div className="schema-row" key={i}>
                        <div className="schema-field-name">
                          <span>
                            {f.type === "number"
                              ? "#"
                              : f.type === "boolean"
                                ? "◐"
                                : "T"}
                          </span>
                          <input
                            aria-label={`Field ${i + 1} name`}
                            value={f.name}
                            onChange={(e) =>
                              updateField(i, { name: e.target.value })
                            }
                          />
                        </div>
                        <select
                          aria-label={`Field ${i + 1} type`}
                          value={f.type}
                          onChange={(e) =>
                            updateField(i, {
                              type: e.target.value as Field["type"],
                            })
                          }
                        >
                          <option>string</option>
                          <option>number</option>
                          <option>boolean</option>
                        </select>
                        <button
                          aria-label={`Remove ${f.name} field`}
                          disabled={fields.length <= 1}
                          onClick={() =>
                            setFields(fields.filter((_, j) => j !== i))
                          }
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                    <button
                      className="add-field"
                      disabled={fields.length >= 16}
                      onClick={() =>
                        setFields([
                          ...fields,
                          {
                            name: `field_${fields.length + 1}`,
                            type: "string",
                          },
                        ])
                      }
                    >
                      <Plus size={14} />
                      Add a field
                    </button>
                  </div>
                ) : (
                  <div className="json-schema">
                    <textarea
                      aria-label="JSON output schema"
                      rows={9}
                      value={schemaText}
                      onChange={(e) => setSchemaText(e.target.value)}
                      spellCheck={false}
                    />
                    <button
                      className="secondary"
                      onClick={() => {
                        try {
                          const v: unknown = JSON.parse(schemaText);
                          if (
                            !v ||
                            typeof v !== "object" ||
                            !("properties" in v) ||
                            !v.properties ||
                            typeof v.properties !== "object"
                          )
                            throw Error();
                          const next = Object.entries(v.properties).map(
                            ([name, p]) => {
                              if (
                                !p ||
                                typeof p !== "object" ||
                                !("type" in p) ||
                                !["string", "number", "boolean"].includes(
                                  String(p.type),
                                )
                              )
                                throw Error();
                              return {
                                name,
                                type: p.type as Field["type"],
                                ...("x-selector" in p
                                  ? { selector: String(p["x-selector"]) }
                                  : {}),
                              };
                            },
                          );
                          if (!next.length || next.length > 16) throw Error();
                          setFields(next);
                          setSchemaMode("visual");
                          notify("Schema applied.");
                        } catch {
                          setError(
                            "Use an object schema with 1–16 string, number or boolean properties.",
                          );
                        }
                      }}
                    >
                      Apply schema
                    </button>
                    <small>
                      Use x-selector on a property for an optional CSS selector.
                    </small>
                  </div>
                )}
                <div className="option-row">
                  <div>
                    <ShieldCheck size={17} />
                    <span>
                      <strong>Redact personal information</strong>
                      <small>Mask common email, phone and SSN patterns</small>
                    </span>
                  </div>
                  <button
                    className={"switch " + (redact ? "on" : "")}
                    role="switch"
                    aria-checked={redact}
                    aria-label="Redact personal information"
                    onClick={() => setRedact(!redact)}
                  >
                    <span />
                  </button>
                </div>
                <label className="attestation">
                  <input
                    type="checkbox"
                    checked={attest}
                    onChange={(e) => setAttest(e.target.checked)}
                  />
                  <span>
                    I have the right to access this source and use its content
                    under the <Link href="/terms">acceptable use policy</Link>.
                  </span>
                </label>
                {error && (
                  <div className="error-message" role="alert">
                    {error}
                  </div>
                )}
                <button
                  className="primary run-button"
                  onClick={run}
                  disabled={busy}
                >
                  {busy ? (
                    <Loader2 className="spin" size={16} />
                  ) : (
                    <Play size={15} fill="currentColor" />
                  )}
                  {busy
                    ? "Extracting structure…"
                    : mode === "demo"
                      ? "Run demo extraction"
                      : "Extract from URL"}
                  <kbd>⌘ ↵</kbd>
                </button>
                <p className="run-note">
                  <LockKeyhole size={12} />
                  {mode === "demo"
                    ? "Runs locally against a bundled HTML fixture."
                    : "Live extraction requires sign-in and operator activation."}
                </p>
              </div>
            </section>
            <section className="output-panel" aria-label="Extraction output">
              <div className="panel-heading">
                <span>
                  <Braces size={17} />
                  Structured output
                </span>
                <span className="step-label">02 — RESULTS</span>
              </div>
              <div className="output-toolbar">
                <div
                  className="format-tabs"
                  role="tablist"
                  aria-label="Output format"
                >
                  {(["JSON", "CSV", "Markdown"] as const).map((f) => (
                    <button
                      role="tab"
                      aria-selected={format === f}
                      key={f}
                      className={format === f ? "selected" : ""}
                      onClick={() => setFormat(f)}
                    >
                      {f === "JSON" && <FileJson size={13} />} {f}
                    </button>
                  ))}
                </div>
                <div className="output-actions">
                  <button
                    aria-label="Copy output"
                    disabled={!result || busy}
                    onClick={() => copy(output)}
                  >
                    <Copy size={15} />
                  </button>
                  <button
                    aria-label="Download output"
                    disabled={!result || busy}
                    onClick={download}
                  >
                    <ArrowDownToLine size={16} />
                  </button>
                </div>
              </div>
              <div
                className={"code-surface " + (!result ? "empty" : "")}
                role="tabpanel"
                aria-label={`${format} output`}
                aria-busy={busy}
              >
                {busy ? (
                  <div className="skeleton-output">
                    <div className="extracting-indicator">
                      <Loader2 size={18} className="spin" />
                      Reading, checking, structuring…
                    </div>
                    {[75, 55, 85, 60, 45, 70, 55, 80].map((width, i) => (
                      <div
                        key={i}
                        className="skeleton-line"
                        style={{ width: width + "%" }}
                      />
                    ))}
                  </div>
                ) : result ? (
                  <div className="code-lines">
                    {output.split("\n").map((line, i) => (
                      <div className="code-line" key={i}>
                        <span className="line-number">{i + 1}</span>
                        <code>
                          {format === "JSON"
                            ? line
                                .split(
                                  /("(?:[^"\\]|\\.)*"\s*:|"(?:[^"\\]|\\.)*")/g,
                                )
                                .map((part, j) => (
                                  <span
                                    key={j}
                                    className={
                                      part.endsWith(":")
                                        ? "json-key"
                                        : part.startsWith('"')
                                          ? "json-string"
                                          : ""
                                    }
                                  >
                                    {part}
                                  </span>
                                ))
                            : line}
                        </code>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="output-empty">
                    <div className="empty-mark">
                      <Mark size={38} />
                    </div>
                    <h2>A place for the useful parts.</h2>
                    <p>
                      Your structured data will appear here.
                      <br />
                      Run the demo to see the whole picture.
                    </p>
                    <div className="empty-file">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="empty-formats">
                      JSON <span>·</span> CSV <span>·</span> MARKDOWN
                    </span>
                  </div>
                )}
              </div>
              <div className="output-status">
                <span className={"status-dot " + (result ? "success" : "")} />
                <span>
                  {busy
                    ? "Extraction in progress"
                    : result
                      ? "Extraction complete"
                      : "Ready when you are"}
                </span>
                <span className="output-encoding">UTF-8</span>
                {result && (
                  <span className="mode-chip">{result.metadata.mode}</span>
                )}
              </div>
              <div className="metadata">
                <div>
                  <span>RECORDS</span>
                  <strong>{result?.metadata.records ?? "—"}</strong>
                </div>
                <div>
                  <span>FIELDS</span>
                  <strong>{result?.metadata.fields ?? fields.length}</strong>
                </div>
                <div>
                  <span>LATENCY</span>
                  <strong>
                    {result ? result.metadata.latencyMs + " ms" : "—"}
                  </strong>
                </div>
                <div>
                  <span>TOKENS</span>
                  <strong>{result?.metadata.tokens ?? "n/a"}</strong>
                </div>
              </div>
              <div className="checks">
                <div className="checks-heading">
                  <ShieldCheck size={15} />
                  <strong>Extraction checks</strong>
                  {result && (
                    <span className="badge demo">
                      {mode === "demo" ? "LOCAL FIXTURE" : "PASSED"}
                    </span>
                  )}
                </div>
                {result ? (
                  <ul>
                    {result.metadata.compliance.map((c) => (
                      <li key={c}>
                        <Check size={13} />
                        {c}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Source and policy details appear after your first run.</p>
                )}
              </div>
              <div className="output-bottom">
                <span>
                  <History size={14} />
                  {result
                    ? "Results stay in this browser tab."
                    : "Every extraction starts with a source."}
                </span>
                <button disabled={!attest} onClick={save}>
                  Save recipe <Plus size={14} />
                </button>
              </div>
            </section>
          </div>
          <section
            className="template-strip"
            aria-labelledby="template-heading"
          >
            <div>
              <span className="eyebrow">LESS SETUP. MORE SIGNAL.</span>
              <h2 id="template-heading">A useful starting point.</h2>
              <p>Choose a schema, then make it yours.</p>
            </div>
            <div className="template-options">
              {templates.map((t, i) => (
                <button
                  key={t.id}
                  className={template === t.id ? "active" : ""}
                  onClick={() => selectTemplate(t.id)}
                >
                  <span className="template-index">0{i + 1}</span>
                  <strong>{t.name}</strong>
                  <small>{t.description}</small>
                  <ArrowRight size={14} />
                </button>
              ))}
            </div>
          </section>
          <div className="workbench-note">
            <ShieldCheck size={15} />
            <span>
              Built for the public web. No login bypass. No CAPTCHA solving.
              Publisher rules come first.
            </span>
            <Link href="/bot-info">
              Read our policy <ArrowRight size={13} />
            </Link>
          </div>
        </main>
        <Footer />
      </div>
      {toast && (
        <div role="status" className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
      {panel && (
        <div className="modal-backdrop" onClick={() => setPanel(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              panel === "api"
                ? "API code"
                : panel === "recipes"
                  ? "Saved recipes"
                  : "Quick start"
            }
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h2>
                {panel === "api"
                  ? "Take the structure with you."
                  : panel === "recipes"
                    ? "Your saved recipes."
                    : "Your first extraction."}
              </h2>
              <button
                aria-label="Close dialog"
                onClick={() => setPanel(null)}
                autoFocus
              >
                <X size={20} />
              </button>
            </div>
            {panel === "api" ? (
              <>
                <p>
                  Generated from your current configuration. The demo endpoint
                  works without authentication. Live calls use a signed-in
                  session; API keys are a Phase 2 integration.
                </p>
                <div className="snippet-tabs">
                  {["cURL", "TypeScript", "Python"].map((l) => (
                    <button
                      key={l}
                      className={language === l ? "active" : ""}
                      onClick={() => setLanguage(l)}
                    >
                      {l}
                    </button>
                  ))}
                  <button onClick={() => copy(snippet)}>
                    <Copy size={14} />
                    Copy code
                  </button>
                </div>
                <pre>{snippet}</pre>
                <Link className="inline-link" href="/docs">
                  Read the API contract <ArrowRight size={14} />
                </Link>
              </>
            ) : panel === "recipes" ? (
              <>
                {!email ? (
                  <div className="recipe-empty">
                    <FolderOpen size={32} />
                    <h3>A workspace for repeatable work.</h3>
                    <p>
                      Sign in to save URLs, prompts and schemas. Extracted
                      content is never saved automatically.
                    </p>
                    <Link className="primary" href="/sign-in">
                      Sign in to save recipes <ArrowRight size={15} />
                    </Link>
                  </div>
                ) : saved.length ? (
                  saved.map((s) => (
                    <button
                      className="saved-row"
                      key={s.id}
                      onClick={() => {
                        setUrl(s.url);
                        setPrompt(s.prompt);
                        if (Array.isArray(s.schema))
                          setFields(s.schema as Field[]);
                        if (templates.some((t) => t.id === s.template))
                          setTemplate(s.template as Template);
                        setRedact(s.redact);
                        setMode(
                          s.url.includes("demo.coscina.test") ? "demo" : "live",
                        );
                        setAttest(false);
                        setResult(null);
                        setPanel(null);
                      }}
                    >
                      <Globe2 size={18} />
                      <span>
                        <strong>{s.url}</strong>
                        <small>{s.prompt}</small>
                      </span>
                      <ArrowRight size={16} />
                    </button>
                  ))
                ) : (
                  <p>
                    No saved recipes yet. Configure an extraction, confirm
                    access, then select Save recipe. Refresh the dashboard to
                    see new saves.
                  </p>
                )}
              </>
            ) : (
              <ol className="quick-steps">
                <li>
                  <strong>Choose a source.</strong>
                  <p>
                    Try the local demo catalog, or switch to a public HTTPS page
                    in your signed-in workspace.
                  </p>
                </li>
                <li>
                  <strong>Define the useful parts.</strong>
                  <p>
                    Select a template and edit its fields. Model extraction
                    follows the prompt when a provider is configured; structured
                    extraction follows the schema and publisher metadata.
                  </p>
                </li>
                <li>
                  <strong>Confirm access and extract.</strong>
                  <p>
                    Review your right to use the content. Publisher restrictions
                    always apply to live requests.
                  </p>
                </li>
                <li>
                  <strong>Inspect and export.</strong>
                  <p>
                    Switch between JSON, CSV and Markdown, copy the result, or
                    download a file. Ctrl/Cmd + Enter runs extraction; Ctrl/Cmd
                    + K focuses the source.
                  </p>
                </li>
              </ol>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

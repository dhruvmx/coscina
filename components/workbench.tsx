"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Terminal,
  Copy,
  Download,
  Plus,
  History,
  Bookmark,
  LogOut,
  Globe2,
  Play,
  X,
  Trash2,
  Check,
  BookOpen,
  FileText,
  BriefcaseBusiness,
  ShoppingBag,
  KeyRound,
  Table2,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import { templates, type Template } from "@/data/templates";
import { site } from "@/data/site";
import { Brand } from "./brand";
import { Footer } from "./footer";
import { Stream } from "./stream";
import { DynamicIsland } from "./dynamic-island";
import { SchemaEditor, valid } from "./schema-editor";
import { Snippet } from "./snippet";
import { scrollToTarget } from "@/lib/motion/scroll";
import { suggest } from "@/lib/scraper/suggest";
import { csv } from "@/lib/scraper/format";
import { requestSchema, type ExtractionResult, type Field } from "@/lib/schema";
import { gsap } from "gsap";
type Entry = {
  id: string;
  created_at: string;
  url?: string;
  source?: string;
  prompt?: string;
  schema?: Field[];
  template?: Template;
  redact?: boolean;
  records?: number;
};
type Kind = "jobs" | "runs";
type Panel = Kind | "api" | null;
const icons = [ShoppingBag, BookOpen, BriefcaseBusiness, FileText];
const formats = ["Table", "JSON", "CSV", "Markdown"] as const;
const demoUrl = (t: Template) => "https://demo.coscina.test/" + t;
const empty = { jobs: [] as Entry[], runs: [] as Entry[] };
async function api(path: string, method = "GET", data?: unknown) {
  const r = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
    cache: "no-store",
  });
  const body = await r.json().catch(() => null);
  if (!r.ok || !body)
    throw Error(body?.error || "Connection interrupted. Please try again.");
  return body;
}
const problem = (e: unknown) =>
  e instanceof Error ? e.message : "Try again in a moment.";
export function Workbench({
  account,
  model = false,
}: {
  account?: string;
  model?: boolean;
}) {
  const router = useRouter();
  const [template, choose] = useState<Template>("products"),
    [fields, setFields] = useState(templates[0].fields),
    [prompt, setPrompt] = useState(templates[0].prompt);
  const [url, setUrl] = useState(account ? "" : demoUrl("products")),
    [redact, mask] = useState(true),
    [attest, confirm] = useState(false),
    [archive, keep] = useState(false);
  const [format, view] = useState<(typeof formats)[number]>(
      account ? "Table" : "JSON",
    ),
    [schemaMode, edit] = useState<"visual" | "json">("visual");
  const [result, show] = useState<ExtractionResult | null>(null),
    [busy, wait] = useState(false),
    [error, report] = useState(""),
    [toast, tell] = useState(""),
    [paused, pause] = useState(false);
  const [library, update] = useState(empty),
    [panel, open] = useState<Panel>(null),
    [query, search] = useState(""),
    [remove, ask] = useState(""),
    [libraryError, warn] = useState(""),
    [pending, hold] = useState(false);
  const urlRef = useRef<HTMLInputElement>(null),
    modal = useRef<HTMLDialogElement>(null),
    runRef = useRef(() => {}),
    live = !!account,
    mode = live ? "live" : "demo";
  const payload = { url: url.trim(), prompt, template, fields, redact, attest };
  const go = useCallback(
    () => scrollToTarget("#workbench", live || innerWidth <= 700 ? -24 : -94),
    [live],
  );
  const output = result
    ? format === "JSON"
      ? JSON.stringify(result.data, null, 2)
      : format === "Markdown"
        ? result.markdown
        : csv(result.data)
    : "";
  function select(id: Template) {
    const t = templates.find((t) => t.id === id)!;
    choose(id);
    setFields(t.fields);
    setPrompt(t.prompt);
    edit("visual");
    show(null);
    report("");
    if (!live) setUrl(demoUrl(id));
  }
  function reset() {
    select("products");
    setUrl("");
    confirm(false);
    mask(true);
    keep(false);
    open(null);
    urlRef.current?.focus();
  }
  function validate() {
    if (schemaMode === "json")
      return "Apply your JSON schema or switch to Visual before continuing.";
    if (!valid(fields))
      return "Use unique field names starting with a letter. Use only letters, numbers and underscores, up to 40 characters.";
    if (!attest)
      return "Confirm your right to access the source before extracting.";
    if (!requestSchema.safeParse(payload).success)
      return "Enter a public HTTPS URL and a description of at least five characters.";
    return "";
  }
  async function run() {
    if (busy || pending || panel) return;
    const message = validate();
    report(message);
    if (message) return;
    wait(true);
    tell("");
    show(null);
    try {
      const data = await api(live ? "/api/extract" : "/api/demo", "POST", {
        ...payload,
        archive,
      });
      show(data);
      if (data.run)
        update((prev) => ({ ...prev, runs: [data.run, ...prev.runs] }));
      if (data.warning) report(data.warning);
    } catch (e) {
      report(problem(e));
    } finally {
      wait(false);
    }
  }
  async function save() {
    const message = validate();
    report(message);
    if (message || pending) return;
    hold(true);
    try {
      const job = await api("/api/jobs", "POST", payload);
      update((prev) => ({ ...prev, jobs: [job, ...prev.jobs] }));
      tell("Recipe saved");
    } catch (e) {
      report(problem(e));
    } finally {
      hold(false);
    }
  }
  async function loadLibrary() {
    warn("");
    hold(true);
    try {
      update(await api("/api/jobs"));
    } catch (e) {
      warn(problem(e));
    } finally {
      hold(false);
    }
  }
  useEffect(() => {
    if (account) {
      const timer = setTimeout(() => void loadLibrary(), 0);
      return () => clearTimeout(timer);
    }
  }, [account]);
  async function restore(item: Entry, kind: Kind) {
    hold(true);
    warn("");
    try {
      const saved =
        kind === "runs"
          ? await api("/api/jobs?id=" + item.id)
          : { config: { ...item, fields: item.schema, attest: true } };
      const parsed = requestSchema.safeParse(saved.config);
      if (!parsed.success)
        throw Error("This saved configuration cannot be opened.");
      const c = parsed.data;
      choose(c.template);
      setFields(c.fields);
      setUrl(c.url.startsWith("https://demo.coscina.test/") ? "" : c.url);
      setPrompt(c.prompt);
      mask(c.redact);
      confirm(false);
      edit("visual");
      show(saved.output ? { ...saved.output, run: item } : null);
      report("");
      open(null);
      go();
    } catch (e) {
      warn(problem(e));
      if (!panel) tell(problem(e));
    } finally {
      hold(false);
    }
  }
  async function discard(id: string, kind: Kind) {
    hold(true);
    warn("");
    try {
      await api("/api/jobs", "DELETE", { id, kind });
      update((prev) => ({
        ...prev,
        [kind]: prev[kind].filter((v) => v.id !== id),
      }));
      ask("");
    } catch (e) {
      warn(problem(e));
    } finally {
      hold(false);
    }
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      tell("Copied");
    } catch {
      tell("Clipboard unavailable. Select the text to copy it.");
    }
  }
  function download() {
    const ext =
      format === "JSON" ? "json" : format === "Markdown" ? "md" : "csv";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([output], {
        type:
          ext === "csv"
            ? "text/csv"
            : ext === "md"
              ? "text/markdown"
              : "application/json",
      }),
    );
    a.download = "coscina-" + template + "." + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  useEffect(() => {
    runRef.current = () => void run();
  });
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (panel || !(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        go();
        urlRef.current?.focus({ preventScroll: true });
      }
      if (e.key === "Enter") {
        e.preventDefault();
        runRef.current();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [panel, go]);
  useEffect(() => {
    if (panel) modal.current?.showModal();
    else modal.current?.close();
  }, [panel]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => tell(""), 3000);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!result) return;
    if (innerWidth <= 850) scrollToTarget(".output-panel", -18);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const nodes = Array.from(
        document.querySelectorAll(".output-panel tbody tr,.output-panel pre"),
      ).slice(0, 16);
      if (nodes.length)
        gsap.from(nodes, {
          x: 10,
          opacity: 0.3,
          duration: 0.38,
          stagger: 0.035,
          ease: "power3.out",
          clearProps: "all",
        });
    });
    return () => ctx.revert();
  }, [result, format, live]);
  const kind = panel === "jobs" ? "jobs" : "runs";
  const items = library[kind].filter(
    (v) =>
      (v.url || v.source || "").toLowerCase().includes(query.toLowerCase()) ||
      v.prompt?.toLowerCase().includes(query.toLowerCase()),
  );
  function browse(next: Kind) {
    search("");
    ask("");
    open(next);
    void loadLibrary();
  }
  const apiButton = (
    <button
      className="secondary"
      aria-label="Get API code"
      onClick={() => open("api")}
    >
      <Terminal size={16} />
      API code
    </button>
  );
  const rows = result?.data || [];
  const keys = Object.keys(rows[0] || {});
  return (
    <div className={live ? "workspace" : "marketing"}>
      {live ? (
        <aside className="rail">
          <Brand />
          <nav aria-label="Workspace">
            <button disabled={busy} onClick={reset}>
              <Plus />
              New extraction
            </button>
            <button disabled={busy} onClick={() => browse("jobs")}>
              <Bookmark />
              Recipes <span>{library.jobs.length}</span>
            </button>
            <button disabled={busy} onClick={() => browse("runs")}>
              <History />
              History <span>{library.runs.length}</span>
            </button>
          </nav>
          <div className="recent">
            <strong>Recent runs</strong>
            {libraryError ? (
              <button onClick={loadLibrary}>
                <RefreshCw />
                Retry library
              </button>
            ) : library.runs.length ? (
              library.runs.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  disabled={busy || pending}
                  onClick={() => void restore(item, "runs")}
                >
                  <Globe2 />
                  <span>{item.source?.replace(/^https:\/\//, "")}</span>
                </button>
              ))
            ) : (
              <p>Runs you choose to keep will appear here.</p>
            )}
          </div>
          <div className="account">
            <Link href="/docs">
              <BookOpen />
              Docs
            </Link>
            <Link href="/dashboard/password">
              <KeyRound />
              Password
            </Link>
            <div>
              <b>{account?.[0].toUpperCase()}</b>
              <span>{account}</span>
              <button
                aria-label="Sign out"
                title="Sign out"
                onClick={async () => {
                  const { browserAuth } = await import("@/lib/auth/client");
                  const res = await browserAuth()?.auth.signOut({
                    scope: "local",
                  });
                  if (res?.error) tell("Sign out failed. Try again.");
                  else location.replace("/");
                }}
              >
                <LogOut />
              </button>
            </div>
          </div>
        </aside>
      ) : (
        <>
          <header className="bar">
            <Brand />
            <nav>
              <Link href="/docs">Docs</Link>
              <Link className="secondary" href="/sign-in">
                Sign in <ArrowUpRight size={15} />
              </Link>
            </nav>
          </header>
          <DynamicIsland
            busy={busy}
            result={result}
            mode={mode}
            paused={paused}
            error={error}
            onPause={() => pause(!paused)}
            onWorkbench={go}
            onRecipes={() => router.push("/dashboard")}
          />
        </>
      )}
      <main id="main">
        {!live && (
          <section className="lead">
            <div className="lead-copy">
              <h1>
                {site.hero.lines[0]}
                <br />
                <span>{site.hero.lines[1]}</span>
              </h1>
              <p>{site.hero.description}</p>
              <div className="actions">
                <Link className="primary" href="/sign-in?create=1">
                  Get started <ArrowRight size={18} />
                </Link>
                <button className="secondary" onClick={go}>
                  Try the demo <ArrowDown size={16} />
                </button>
              </div>
            </div>
            <div className="flow">
              <Stream paused={paused} />
              <div className="labels" aria-hidden="true">
                {templates[0].fields.map((f) => (
                  <span key={f.name}>{f.name}</span>
                ))}
              </div>
            </div>
          </section>
        )}
        <section id="workbench">
          <div className="studio-heading">
            <div>
              {live ? (
                <h1>Extraction workspace</h1>
              ) : (
                <h2>Try an extraction</h2>
              )}
              <p>
                {live
                  ? "Start with a public URL or open a saved recipe."
                  : "Edit the fields and run the sample. No account needed."}
              </p>
            </div>
            {apiButton}
          </div>
          <div className="template-options">
            {templates.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  disabled={busy}
                  key={t.id}
                  aria-pressed={template === t.id}
                  onClick={() => select(t.id)}
                >
                  <Icon size={16} />
                  {t.name}
                </button>
              );
            })}
          </div>
          <div className="work-grid">
            <fieldset className="config" disabled={busy}>
              <div className="line">
                <label htmlFor="target-url">Source URL</label>
                {live ? (
                  <button
                    onClick={() => {
                      select("products");
                      setUrl(location.origin + "/catalog");
                      confirm(false);
                    }}
                  >
                    Use sample URL
                  </button>
                ) : (
                  <Link href="/sign-in">
                    Use a live URL <ArrowUpRight size={14} />
                  </Link>
                )}
              </div>
              <div className="source">
                <Globe2 size={16} />
                <input
                  id="target-url"
                  ref={urlRef}
                  readOnly={!live}
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    confirm(false);
                    show(null);
                  }}
                  placeholder="https://example.com/products"
                />
                <kbd>Ctrl K</kbd>
              </div>
              <div className="line">
                <label htmlFor="description">
                  {model ? "Extraction instructions" : "Describe the fields"}
                </label>
                {!model && (
                  <button
                    onClick={() => {
                      const proposed = suggest(prompt, template);
                      if (!proposed.length) {
                        report(
                          "Name fields like title, price or URL in your description, or add them below.",
                        );
                        return;
                      }
                      report("");
                      setFields(proposed);
                      edit("visual");
                      show(null);
                      tell("Fields updated");
                    }}
                  >
                    Suggest fields
                  </button>
                )}
              </div>
              <textarea
                id="description"
                rows={2}
                maxLength={1000}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              {!model && (
                <small>
                  Suggest common fields from your description, or edit them
                  below.
                </small>
              )}
              <SchemaEditor
                {...{
                  fields,
                  setFields: (next: Field[]) => {
                    setFields(next);
                    show(null);
                  },
                  schemaMode,
                  setSchemaMode: edit,
                  notify: tell,
                }}
              />
              <div className="line preference">
                <button
                  className="toggle"
                  role="switch"
                  aria-checked={redact}
                  onClick={() => {
                    mask(!redact);
                    show(null);
                  }}
                >
                  <i />
                  Mask personal data
                </button>
                {live && (
                  <button
                    className="toggle"
                    role="switch"
                    aria-checked={archive}
                    onClick={() => keep(!archive)}
                  >
                    <i />
                    Save to history
                  </button>
                )}
              </div>
              <label className="attest">
                <input
                  type="checkbox"
                  checked={attest}
                  onChange={(e) => confirm(e.target.checked)}
                />
                <span>
                  I have permission to use this source under the{" "}
                  <Link href="/terms">acceptable use policy</Link>.
                </span>
              </label>
              {error && (
                <div role="alert" className="error-message">
                  {error}
                </div>
              )}
              <div className="actions">
                <button
                  className="primary"
                  onClick={run}
                  disabled={busy || pending}
                >
                  <Play size={15} fill="currentColor" />
                  {busy
                    ? "Extracting…"
                    : live
                      ? "Run extraction"
                      : "Run demo extraction"}
                </button>
                {live && (
                  <button
                    className="secondary"
                    disabled={pending}
                    onClick={save}
                  >
                    <Bookmark size={16} />
                    Save recipe
                  </button>
                )}
              </div>
              {toast === "Recipe saved" && (
                <p className="saved" role="status">
                  Recipe saved
                </p>
              )}
            </fieldset>
            <section className="output-panel" aria-label="Extraction output">
              <div className="line">
                <strong>Results</strong>
                <div className="tools">
                  <button
                    disabled={!result}
                    onClick={() => copy(output)}
                    aria-label="Copy output"
                    title={format === "Table" ? "Copy CSV" : "Copy output"}
                  >
                    <Copy />
                  </button>
                  <button
                    disabled={!result}
                    onClick={download}
                    title={
                      format === "Table" ? "Download CSV" : "Download output"
                    }
                    aria-label="Download output"
                  >
                    <Download />
                  </button>
                </div>
              </div>
              <div className="tabs" role="tablist" aria-label="Output format">
                {formats.map((f) => (
                  <button
                    key={f}
                    role="tab"
                    aria-controls="output"
                    aria-selected={format === f}
                    onClick={() => view(f)}
                  >
                    {f === "Table" && <Table2 size={14} />}
                    {f}
                  </button>
                ))}
              </div>
              <div
                className="surface"
                id="output"
                role="tabpanel"
                aria-label={format + " output"}
                tabIndex={0}
                data-lenis-prevent
                aria-busy={busy}
              >
                {busy ? (
                  <div className="skeleton" role="status">
                    Checking the source and extracting fields…
                    {[90, 65, 70, 80, 50].map((n) => (
                      <i key={n} style={{ width: n + "%" }} />
                    ))}
                  </div>
                ) : !result ? (
                  <div className="blank">
                    <div className="blank-lines" aria-hidden="true">
                      {fields.slice(0, 5).map((f, i) => (
                        <div key={i}>
                          <span>{f.name || "field"}</span>
                          <i />
                          <i />
                        </div>
                      ))}
                    </div>
                    <h3>
                      {live ? "Ready for a source" : "Preview the sample"}
                    </h3>
                    <p>
                      {live
                        ? "Enter a URL and run the extraction to see your rows."
                        : "Run the demo to see these fields filled in."}
                    </p>
                  </div>
                ) : !rows.length ? (
                  <div className="blank">
                    No records found. Try a different source or schema.
                  </div>
                ) : format === "Table" ? (
                  <table>
                    <thead>
                      <tr>
                        {keys.map((k) => (
                          <th key={k}>{k}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i}>
                          {keys.map((k) => (
                            <td data-label={k} key={k}>
                              {r[k] === null ? (
                                <em>null</em>
                              ) : /^https?:\/\//.test(String(r[k])) ? (
                                <details className="cell-url">
                                  <summary title={String(r[k])}>
                                    {String(r[k]).split("/")[2]}
                                  </summary>
                                  {String(r[k])}
                                </details>
                              ) : (
                                String(r[k])
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <pre>{output}</pre>
                )}
              </div>
              <div className="stats" role="status">
                {result ? (
                  <>
                    <span>
                      <Check size={15} />
                      {result.metadata.records} {result.metadata.records === 1 ? "record" : "records"}
                    </span>
                    <span>{result.metadata.fields} {result.metadata.fields === 1 ? "field" : "fields"}</span>
                    <span>{result.metadata.latencyMs} ms</span>
                    <span>{result.metadata.mode}</span>
                    {result.metadata.tokens != null && (
                      <span>{result.metadata.tokens} tokens</span>
                    )}
                  </>
                ) : (
                  <span>
                    {live ? "Public HTML only" : "Demo · No external requests"}
                  </span>
                )}
              </div>
              {result && (
                <details>
                  <summary>Source and checks</summary>
                  <p>{result.metadata.source}</p>
                  <p>{new Date(result.metadata.timestamp).toLocaleString()}</p>
                  {result.metadata.compliance.map((c) => (
                    <p key={c}>{c}</p>
                  ))}
                </details>
              )}
              {live && (
                <p className="retention">
                  {result
                    ? "run" in result && result.run
                      ? "Saved in history."
                      : "Download this result to keep a copy."
                    : archive
                      ? "History keeps up to 50 runs, 500 KB each."
                      : "History is off. Download results before leaving."}
                </p>
              )}
            </section>
          </div>
        </section>
        {!live && (
          <section className="outro">
            <div>
              <h2>Keep the recipe.</h2>
              <p>
                Save a page and its fields, return for fresh data, or keep a
                copy of the rows in your private history.
              </p>
            </div>
            <Link className="primary" href="/sign-in?create=1">
              Create workspace <ArrowRight size={18} />
            </Link>
          </section>
        )}
        {live && (
          <div className="bottom">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/bot-info">Publisher policy</Link>
          </div>
        )}
      </main>
      {!live && <Footer />}
      <dialog
        ref={modal}
        onCancel={() => open(null)}
        aria-labelledby="panel-title"
        data-lenis-prevent
      >
        <div className="line">
          <h2 id="panel-title">
            {panel === "api"
              ? "API code"
              : kind === "jobs"
                ? "Saved recipes"
                : "Run history"}
          </h2>
          <button aria-label="Close" onClick={() => open(null)}>
            <X />
          </button>
        </div>
        {panel === "api" ? (
          <Snippet {...{ payload, mode, copy }} />
        ) : (
          <>
            <input
              className="search"
              aria-label="Search library"
              placeholder="Search by source"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            {libraryError ? (
              <div role="alert">
                {libraryError}
                <button onClick={loadLibrary}>Retry</button>
              </div>
            ) : pending ? (
              <p>Loading…</p>
            ) : items.length ? (
              items.map((item) => (
                <div className="entry" key={item.id}>
                  <button onClick={() => restore(item, kind)}>
                    <span>
                      {item.url || item.source}
                      <small>
                        {new Date(item.created_at).toLocaleString()} ·{" "}
                        {item.prompt ?? item.records + (item.records === 1 ? " record" : " records")}
                      </small>
                    </span>
                    <ChevronRight size={16} />
                  </button>
                  {remove === item.id ? (
                    <>
                      <button onClick={() => discard(item.id, kind)}>
                        Delete
                      </button>
                      <button onClick={() => ask("")}>Cancel</button>
                    </>
                  ) : (
                    <button
                      aria-label="Delete item"
                      onClick={() => ask(item.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p>
                {query
                  ? "No matching sources."
                  : kind === "jobs"
                    ? "Save a recipe to reuse its fields and URL here."
                    : "Turn on Save to history before a run to keep the result here."}
              </p>
            )}
          </>
        )}
        {panel && toast && <p role="status">{toast}</p>}
      </dialog>
      {!panel && toast && toast !== "Recipe saved" && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

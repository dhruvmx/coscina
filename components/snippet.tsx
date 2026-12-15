import type { ExtractionRequest } from "@/lib/schema";
import { useState } from "react";
export function Snippet({
  payload,
  mode,
  copy,
}: {
  payload: Omit<ExtractionRequest, "attest"> & { attest: boolean };
  mode: string;
  copy: (v: string) => void;
}) {
  const [language, setLanguage] = useState("cURL");
  const endpoint =
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://YOUR_DEPLOYMENT") +
    (mode === "demo" ? "/api/demo" : "/api/extract");
  const body = JSON.stringify({ ...payload, attest: payload.attest }, null, 2);
  const snippet =
    language === "cURL"
      ? `curl '${endpoint}' \\\n  -X POST \\\n  -H 'Content-Type: application/json' \\\n${mode === "live" ? "  -H 'Cookie: YOUR_AUTHENTICATED_SESSION_COOKIE' \\\n" : ""}  --data '${body.replaceAll("'", "'\\''")}'`
      : language === "TypeScript"
        ? `const response = await fetch(${JSON.stringify(endpoint)}, {\n  method: 'POST',\n  credentials: 'include', // same-origin authenticated session\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify(${body})\n});\nif (!response.ok) throw new Error(await response.text());\nconst result = await response.json();`
        : `import requests, json, os\n\n# Live requests require your authenticated session cookies.\nsession = requests.Session()\n${mode === "live" ? 'session.headers["Cookie"] = os.environ["COSCINA_COOKIE"]\n' : ""}\nresponse = session.post(\n    ${JSON.stringify(endpoint)},\n    json=json.loads(${JSON.stringify(body)}),\n    timeout=60,\n)\nresponse.raise_for_status()\nprint(response.json())`;

  return (
    <>
      <div className="tabs">
        {["cURL", "TypeScript", "Python"].map((l) => (
          <button
            key={l}
            aria-pressed={l === language}
            onClick={() => setLanguage(l)}
          >
            {l}
          </button>
        ))}
      </div>
      {mode === "live" && (
        <p>
          Use your authenticated session only on your own device. Keep cookies
          private. Run only with permission.
        </p>
      )}
      <pre>{snippet}</pre>
      <button className="secondary" onClick={() => copy(snippet)}>
        Copy code
      </button>
    </>
  );
}

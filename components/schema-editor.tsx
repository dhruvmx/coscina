import type { Field } from "@/lib/schema";
import { Plus, X } from "lucide-react";
import { useState } from "react";
export function valid(fields: Field[]) {
  return (
    fields.length > 0 &&
    fields.length <= 16 &&
    new Set(fields.map((f) => f.name)).size === fields.length &&
    fields.every(
      (f) =>
        /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(f.name) &&
        (f.selector?.length || 0) <= 160,
    )
  );
}
export function SchemaEditor({
  fields,
  setFields,
  schemaMode,
  setSchemaMode,
  notify,
}: {
  fields: Field[];
  setFields: (fields: Field[]) => void;
  schemaMode: string;
  setSchemaMode: (mode: "visual" | "json") => void;
  notify: (message: string) => void;
}) {
  const [schemaText, setSchemaText] = useState(""),
    [error, setError] = useState("");
  function updateField(i: number, change: Partial<Field>) {
    setFields(fields.map((f, j) => (i === j ? { ...f, ...change } : f)));
  }
  return (
    <>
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
                          ...(f.selector ? { "x-selector": f.selector } : {}),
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
            <span>CSS SELECTOR</span>
            <span />
          </div>
          {fields.map((f, i) => (
            <div className="schema-row" key={i}>
              <div className="schema-field-name">
                <span>
                  {f.type === "number" ? "#" : f.type === "boolean" ? "◐" : "T"}
                </span>
                <input
                  aria-label={`Field ${i + 1} name`}
                  value={f.name}
                  onChange={(e) => updateField(i, { name: e.target.value })}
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
              <input
                aria-label={`Field ${i + 1} CSS selector`}
                placeholder="Auto"
                maxLength={160}
                value={f.selector || ""}
                onChange={(e) => updateField(i, { selector: e.target.value })}
              />
              <button
                aria-label={`Remove ${f.name} field`}
                disabled={fields.length <= 1}
                onClick={() => setFields(fields.filter((_, j) => j !== i))}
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
                  name:
                    Array.from({ length: 16 }, (_, n) => `field_${n + 1}`).find(
                      (name) => !fields.some((f) => f.name === name),
                    ) || "field",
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
                const next = Object.entries(v.properties).map(([name, p]) => {
                  if (
                    !p ||
                    typeof p !== "object" ||
                    !("type" in p) ||
                    !["string", "number", "boolean"].includes(String(p.type))
                  )
                    throw Error();
                  return {
                    name,
                    type: p.type as Field["type"],
                    ...("x-selector" in p
                      ? { selector: String(p["x-selector"]) }
                      : {}),
                  };
                });
                if (!valid(next)) throw Error();
                setFields(next);
                setError("");
                setSchemaMode("visual");
                notify("Schema applied.");
              } catch {
                setError(
                  "Use an object schema with 1-16 string, number or boolean properties.",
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
      {error && schemaMode === "json" && <div role="alert">{error}</div>}
    </>
  );
}

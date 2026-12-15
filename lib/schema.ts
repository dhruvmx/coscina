import { z } from "zod";
export const fieldSchema = z.object({
  name: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/),
  type: z.enum(["string", "number", "boolean"]),
  selector: z.string().max(160).optional(),
});
export const requestSchema = z
  .object({
    url: z
      .string()
      .url()
      .max(2048)
      .refine((value) => {
        try {
          const u = new URL(value);
          return u.protocol === "https:" && !u.username && !u.password;
        } catch {
          return false;
        }
      }),
    prompt: z.string().min(5).max(1000),
    fields: z.array(fieldSchema).min(1).max(16),
    redact: z.boolean().default(true),
    attest: z.literal(true),
    template: z
      .enum(["products", "papers", "jobs", "docs"])
      .default("products"),
  })
  .superRefine((v, c) => {
    if (new Set(v.fields.map((f) => f.name)).size !== v.fields.length)
      c.addIssue({
        code: "custom",
        message: "Field names must be unique.",
        path: ["fields"],
      });
  });
export type Field = z.infer<typeof fieldSchema>;
export type ExtractionRequest = z.infer<typeof requestSchema>;
export type Row = Record<string, string | number | boolean | null>;
export type ExtractionResult = {
  data: Row[];
  metadata: {
    source: string;
    mode: "demo" | "structured" | "model";
    latencyMs: number;
    fields: number;
    records: number;
    tokens: number | null;
    compliance: string[];
    timestamp: string;
  };
  markdown: string;
};

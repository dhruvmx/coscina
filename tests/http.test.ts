import { it, expect } from "vitest";
import { limitedJSON } from "@/lib/http";
it("rejects chunked request bodies above the byte limit", async () => {
  const r = new Request("https://example.com", {
    method: "POST",
    body: "x".repeat(17000),
  });
  await expect(limitedJSON(r)).rejects.toThrow("16 KB");
});
it("decodes bounded JSON bodies", async () => {
  const r = new Request("https://example.com", {
    method: "POST",
    body: '{"ok":true}',
  });
  expect(await limitedJSON(r)).toEqual({ ok: true });
});

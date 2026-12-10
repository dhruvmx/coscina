import { beforeEach, afterEach, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  fetch: vi.fn(),
  rpc: vi.fn(),
  auth: vi.fn(),
}));
vi.mock("@/lib/compliance/network", () => ({ safeFetch: mocks.fetch }));
vi.mock("@/lib/auth/server", () => ({
  serverAuth: async () => ({ auth: { getUser: mocks.auth }, rpc: mocks.rpc }),
}));
import { POST } from "@/app/api/extract/route";
const input = {
  url: "https://example.com/products",
  prompt: "Extract products",
  fields: [{ name: "title", type: "string" }],
  attest: true,
  redact: true,
  template: "products",
};
beforeEach(() => {
  vi.stubEnv("LIVE_EXTRACTION_ENABLED", "true");
  vi.stubEnv("CONTACT_EMAIL", "contact@example.test");
  vi.stubEnv("OPENAI_API_KEY", "");
  mocks.auth.mockResolvedValue({ data: { user: { id: "test-user" } } });
  mocks.rpc.mockResolvedValue({ data: true, error: null });
  mocks.fetch.mockReset();
});
afterEach(() => vi.unstubAllEnvs());
it("makes no target-page request when robots disallows access", async () => {
  mocks.fetch.mockResolvedValue({
    status: 200,
    body: "User-agent: *\nDisallow: /",
    type: "text/plain",
  });
  const r = await POST(
    new Request("https://app.test/api/extract", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  );
  expect(r.status).toBe(422);
  expect(mocks.fetch).toHaveBeenCalledTimes(1);
  expect(mocks.fetch.mock.calls[0][0]).toBe("https://example.com/robots.txt");
});
it("fails closed when robots is unavailable", async () => {
  mocks.fetch.mockResolvedValue({
    status: 503,
    body: "unavailable",
    type: "text/plain",
  });
  const r = await POST(
    new Request("https://app.test/api/extract", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  );
  expect(r.status).toBe(422);
  expect(mocks.fetch).toHaveBeenCalledTimes(1);
});
it("never requests a source without a valid session", async () => {
  mocks.auth.mockResolvedValue({ data: { user: null } });
  const r = await POST(
    new Request("https://app.test/api/extract", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  );
  expect(r.status).toBe(401);
  expect(mocks.fetch).not.toHaveBeenCalled();
});
it("does not fetch after an exhausted quota", async () => {
  mocks.rpc.mockResolvedValue({ data: false, error: null });
  const r = await POST(
    new Request("https://app.test/api/extract", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  );
  expect(r.status).toBe(429);
  expect(mocks.fetch).not.toHaveBeenCalled();
});

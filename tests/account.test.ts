import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/account/route";
import { currentUser } from "@/lib/auth/server";
import { library, saveJob, deleteItem } from "@/lib/workspace";

const state = vi.hoisted(() => ({
  cookie: "",
  data: new Map<string, { body: string; etag: string }>(),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => ({ value: state.cookie }),
    set: (_: string, value: string) => {
      state.cookie = value;
    },
  }),
}));
vi.mock("@vercel/blob", () => ({
  get: async (path: string) => {
    const file = state.data.get(path);
    if (!file) return null;
    return { stream: file.body, statusCode: 200, blob: { etag: file.etag } };
  },
  put: async (path: string, body: string, options: { ifMatch?: string }) => {
    if (options.ifMatch !== state.data.get(path)?.etag)
      throw Error("Write conflict");
    state.data.set(path, { body, etag: crypto.randomUUID() });
  },
}));
const password = "test passphrase";
const handle = "Member@example.test";
const send = (body: object, origin = "https://app.test") =>
  POST(
    new Request("https://app.test/api/account", {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({ handle, password, ...body }),
    }),
  );
beforeEach(() => {
  state.data.clear();
  state.cookie = "";
  vi.stubEnv("BLOB_READ_WRITE_TOKEN", "test-only");
});
afterEach(() => vi.unstubAllEnvs());
it("accepts email signup and case-insensitive login and revokes logout", async () => {
  expect((await send({ operation: "create" })).status).toBe(200);
  expect((await currentUser())?.handle).toBe(handle.toLowerCase());
  const first = state.cookie;
  expect(JSON.stringify([...state.data.values()])).not.toContain(password);
  expect((await send({ operation: "create" })).status).toBe(409);
  await send({ operation: "logout" });
  state.cookie = first;
  expect(await currentUser()).toBeNull();
  expect(
    (await send({ operation: "login", password: "incorrect" })).status,
  ).toBe(401);
  expect(
    (await send({ operation: "login", handle: handle.toUpperCase() })).status,
  ).toBe(200);
  expect(state.cookie).not.toBe(first);
});
it("rotates the recovery code and revokes sessions on password changes", async () => {
  const { code } = await (await send({ operation: "create" })).json();
  const oldSession = state.cookie;
  const reset = {
    operation: "recover",
    recovery: code,
    password: "replacement password",
  };
  const response = await send(reset);
  expect(response.status).toBe(200);
  expect((await response.json()).code).not.toBe(code);
  const newSession = state.cookie;
  state.cookie = oldSession;
  expect(await currentUser()).toBeNull();
  state.cookie = newSession;
  expect((await send(reset)).status).toBe(401);
  expect((await send({ operation: "update", current: "wrong" })).status).toBe(
    401,
  );
  expect(
    (await send({ operation: "update", current: reset.password })).status,
  ).toBe(200);
  state.cookie = newSession;
  expect(await currentUser()).toBeNull();
});
it("permits usernames and isolates saved recipes by account ID", async () => {
  expect(
    (await send({ operation: "create", handle: "test_user" })).status,
  ).toBe(200);
  const user = (await currentUser())!;
  const job = await saveJob(user.id, {
    url: "https://example.test",
    prompt: "Fetch name",
    attest: true,
    redact: true,
    fields: [{ name: "name", type: "string" }],
    template: "products",
  });
  expect((await library("other")).value.jobs).toEqual([]);
  expect(await deleteItem("other", "jobs", job!.id)).toBe(false);
  expect((await library(user.id)).value.jobs).toEqual([job]);
});
it("checks the public host when the server uses an internal URL", async () => {
  const response = await POST(new Request("https://localhost/api/account", {
    method: "POST",
    headers: {
      host: "app.test",
      origin: "https://app.test",
      "content-type": "application/json",
    },
    body: JSON.stringify({ operation: "logout" }),
  }));
  expect(response.status).toBe(200);
});
it("rejects cross-origin requests and invalid credentials before storage", async () => {
  expect(
    (await send({ operation: "create" }, "https://other.test")).status,
  ).toBe(403);
  expect((await send({ operation: "create", password: "short" })).status).toBe(
    400,
  );
  expect((await send({ operation: "create", handle: "bad@" })).status).toBe(
    400,
  );
  expect(state.data.size).toBe(0);
});

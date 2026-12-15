import { createHash } from "node:crypto";
import { get, put, del } from "@vercel/blob";

export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export async function read<T>(path: string) {
  const blob = await get(path, { access: "private", useCache: false });
  if (!blob) return null;
  if (blob.statusCode !== 200) throw Error("Unexpected storage response");
  return {
    value: (await new Response(blob.stream).json()) as T,
    etag: blob.blob.etag,
  };
}

// New keys are create-only. Every update must match the version we read.
export async function write(path: string, value: unknown, etag?: string) {
  await put(path, JSON.stringify(value), {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
  });
}

export async function remove(path: string) {
  await del(path);
}

type Limit = { until: number; count: number };
export async function consume(path: string, cap: number, windowMs: number) {
  const current = await read<Limit>(path);
  const now = Date.now();
  const limit =
    current && current.value.until > now
      ? current.value
      : { count: 0, until: now + windowMs };
  if (limit.count >= cap) return false;
  await write(path, { ...limit, count: limit.count + 1 }, current?.etag);
  return true;
}

import { randomUUID } from "node:crypto";
import { consume, digest, read, write, remove } from "@/lib/storage";
import type { ExtractionRequest, ExtractionResult } from "@/lib/schema";

export async function reserve(user: string, host: string, delay: number) {
  try {
    if (!(await consume("hosts/" + digest(host), 1, delay * 1000)))
      return false;
    return await consume("usage/" + user, 50, 86400000);
  } catch {
    throw Error("Usage service unavailable. Please try later.");
  }
}

type Recipe = Omit<ExtractionRequest, "attest" | "fields"> & {
  id: string;
  created_at: string;
  schema: ExtractionRequest["fields"];
};
type Run = { id: string; created_at: string; source: string; records: number };
type Library = { jobs: Recipe[]; runs: Run[] };
type Archive = { config: ExtractionRequest; output: ExtractionResult };
const path = (user: string) => "workspaces/" + user + "/library.json";
const runPath = (user: string, id: string) =>
  "workspaces/" + user + "/" + id + ".json";

export async function library(user: string) {
  const stored = await read<Library>(path(user));
  return { value: stored?.value ?? { jobs: [], runs: [] }, etag: stored?.etag };
}
export async function loadRun(user: string, id: string) {
  const { value } = await library(user);
  if (!value.runs.some((r) => r.id === id)) return null;
  return (await read<Archive>(runPath(user, id)))?.value;
}
export async function saveJob(user: string, input: ExtractionRequest) {
  const { value, etag } = await library(user);
  if (value.jobs.length >= 100) return null;
  const { url, prompt, fields, template, redact } = input;
  const job = {
    id: randomUUID(),
    created_at: new Date().toISOString(),
    url,
    prompt,
    schema: fields,
    template,
    redact,
  };
  value.jobs.unshift(job);
  await write(path(user), value, etag);
  return job;
}
export async function archiveRun(
  user: string,
  config: ExtractionRequest,
  output: ExtractionResult,
) {
  const contents = { config, output };
  if (Buffer.byteLength(JSON.stringify(contents)) > 500000)
    return {
      warning: "Over the 500 KB history limit. Download the output instead.",
    };
  try {
    const { value, etag } = await library(user);
    if (value.runs.length >= 50)
      return { warning: "History is full. Remove an old run to save more." };
    const run = {
      id: randomUUID(),
      created_at: new Date().toISOString(),
      source: config.url,
      records: output.data.length,
    };
    const key = runPath(user, run.id);
    await write(key, contents);
    value.runs.unshift(run);
    try {
      await write(path(user), value, etag);
    } catch (err) {
      await remove(key);
      throw err;
    }
    return { run };
  } catch {
    return { warning: "Could not save this run. Download your result now." };
  }
}
export async function deleteItem(
  user: string,
  kind: "runs" | "jobs",
  id: string,
) {
  const { value, etag } = await library(user);
  const index = value[kind].findIndex((item) => item.id === id);
  if (index < 0) return false;
  value[kind].splice(index, 1);
  await write(path(user), value, etag);
  if (kind === "runs") await remove(runPath(user, id));
  return true;
}

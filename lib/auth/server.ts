import { cookies } from "next/headers";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { digest, read } from "@/lib/storage";

export type Account = {
  id: string;
  handle: string;
  password: string;
  recoveryHash: string;
  sessions: { hash: string; expires: number }[];
};

const secure = process.env.NODE_ENV === "production";
const cookie = secure ? "__Host-coscina" : "coscina";
const lifetime = 14 * 86400;
export const accountPath = (key: string) => "accounts/" + key + ".json";

export async function hashPassword(
  password: string,
  salt = randomBytes(16).toString("hex"),
) {
  const key = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 },
      (err, result) => (err ? reject(err) : resolve(result)),
    ),
  );
  return salt + "." + key.toString("hex");
}

export async function verifyPassword(password: string, encoded?: string) {
  const actual = await hashPassword(password, encoded?.split(".")[0]);
  return (
    !!encoded && timingSafeEqual(Buffer.from(actual), Buffer.from(encoded))
  );
}

export function addSession(account: Account, reset: boolean) {
  const token = randomBytes(32).toString("hex");
  const live = reset
    ? []
    : account.sessions.filter((s) => s.expires > Date.now());
  account.sessions = [
    ...live.slice(-7),
    { hash: digest(token), expires: Date.now() + lifetime * 1000 },
  ];
  return digest(account.handle) + "." + token;
}

export async function setSession(value: string) {
  (await cookies()).set(cookie, value, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: value ? lifetime : 0,
  });
}

export async function currentSession() {
  const value = (await cookies()).get(cookie)?.value;
  if (!value || !/^[a-f0-9]{64}\.[a-f0-9]{64}$/.test(value)) return null;
  const [key, token] = value.split(".");
  const path = accountPath(key);
  const stored = await read<Account>(path);
  const hash = digest(token);
  if (
    !stored?.value.sessions.some(
      (s) => s.hash === hash && s.expires > Date.now(),
    )
  )
    return null;
  return { ...stored, hash, path };
}

export async function currentUser() {
  const session = await currentSession();
  if (!session) return null;
  const { id, handle } = session.value;
  return { id, handle };
}

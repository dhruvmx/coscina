import { lookup } from "node:dns/promises";
import { request } from "node:https";
import ipaddr from "ipaddr.js";
export function publicIP(input: string) {
  try {
    const ip = ipaddr.process(input);
    return ip.range() === "unicast";
  } catch {
    return false;
  }
}
export async function validateTarget(input: string) {
  const url = new URL(input);
  if (
    url.protocol !== "https:" ||
    (url.port && url.port !== "443") ||
    url.username ||
    url.password
  )
    throw Error("Only public HTTPS URLs on port 443 are supported.");
  const host = url.hostname
    .replace(/\.$/, "")
    .replace(/^\[|\]$/g, "")
    .toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    !host.includes(".")
  )
    throw Error("Private and local network targets are blocked.");
  const blocked = (
    process.env.BLOCKED_DOMAINS || "facebook.com,linkedin.com,instagram.com"
  )
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (blocked.some((d) => host === d || host.endsWith("." + d)))
    throw Error("This domain is excluded by the operator.");
  if (
    /\/(?:login|signin|sign-in|account|checkout|auth)(?:\/|$)/i.test(
      url.pathname,
    )
  )
    throw Error("Authenticated and account pages are not supported.");
  const addresses = await lookup(host, { all: true });
  if (!addresses.length || addresses.some((a) => !publicIP(a.address)))
    throw Error("Target resolves to a restricted network.");
  return {
    url,
    address: addresses.find((a) => a.family === 4) ?? addresses[0],
  };
}
// DNS is validated once and pinned to the socket. Redirects are never followed.
export async function safeFetch(input: string, maxBytes = 2_000_000) {
  const { url, address } = await validateTarget(input);
  return new Promise<{ status: number; body: string; type: string }>(
    (resolve, reject) => {
      const req = request(
        url,
        {
          method: "GET",
          agent: false,
          family: address.family,
          headers: {
            "User-Agent": `Coscina/1.0 (+${process.env.NEXT_PUBLIC_SITE_URL || "https://coscina.vercel.app"}/bot-info)`,
            Accept: "text/html,text/plain,application/xhtml+xml",
            "Accept-Encoding": "identity",
          },
          lookup: (_hostname, _options, cb) =>
            cb(null, address.address, address.family),
        },
        (res) => {
          const chunks: Buffer[] = [];
          let bytes = 0;
          res.on("data", (chunk: Buffer) => {
            bytes += chunk.length;
            if (bytes > maxBytes) {
              res.destroy(Error("Response exceeds size limit."));
              return;
            }
            chunks.push(chunk);
          });
          res.on("error", reject);
          res.on("end", () =>
            resolve({
              status: res.statusCode || 500,
              body: Buffer.concat(chunks).toString("utf8"),
              type: String(res.headers["content-type"] || ""),
            }),
          );
        },
      );
      const timer = setTimeout(
        () => req.destroy(Error("Target request timed out.")),
        10000,
      );
      req.on("close", () => clearTimeout(timer));
      req.on("error", reject);
      req.end();
    },
  );
}

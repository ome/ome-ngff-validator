import { S3Client } from "@aws-sdk/client-s3";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { writable } from "svelte/store";

// Opt-in persistence: sessionStorage is per-tab, but readable by any script on the page.
const KEY = "ngff-validator-s3-creds";

/** @type {{ s3: S3Client, region: string, origin: string, credentials: object } | null} */
let creds = null;
try {
  const saved = JSON.parse(sessionStorage.getItem(KEY));
  if (saved) creds = {
    s3: makeS3Client(saved),
    region: saved.region,
    origin: saved.origin,
    credentials: saved,
  };
} catch {}

function makeS3Client(c) {
  const hostname = c.origin ? new URL(c.origin).hostname : "";
  const isAws = /\.amazonaws\.com(?:\.cn)?$/.test(hostname);
  return new S3Client({
    region: c.region || "us-east-1",
    credentials: {
      accessKeyId: c.accessKeyId,
      secretAccessKey: c.secretAccessKey,
    },
    ...(isAws ? {} : c.origin ? {
      endpoint: c.origin,
      forcePathStyle: true,
    } : {}),
  });
}

function s3Location(url) {
  const parsed = new URL(url);
  const virtualHosted = parsed.hostname.match(/^(.+)\.s3(?:[.-][^.]+)?\.amazonaws\.com$/);
  if (virtualHosted) {
    return {
      Bucket: decodeURIComponent(virtualHosted[1]),
      Key: decodeURIComponent(parsed.pathname.replace(/^\/+/, "")),
    };
  }

  const [bucket, ...keyParts] = parsed.pathname.replace(/^\/+/, "").split("/");
  return {
    Bucket: decodeURIComponent(bucket),
    Key: decodeURIComponent(keyParts.join("/")),
  };
}

export const hasCredentials = () => creds !== null;

/** What the UI shows: null, or { origin, remembered }. */
export const credStatus = writable(
  creds && { origin: creds.origin, remembered: true }
);

/** Saved keys were tried and still didn't open the URL. */
export class KeysError extends Error {}

// Plain fetch; a 401/403 from the origin the user entered keys for is retried with SigV4.
// Never prompts: the UI offers a "Use credentials" button (CredentialsDialog) instead.
export async function signedFetch(input, init) {
  const request = new Request(input, init);
  const res = await fetch(request.clone());
  if (!creds?.origin || (res.status !== 401 && res.status !== 403)) return res;
  if (new URL(request.url).origin !== creds.origin) return res;
  // Never cache signed responses: otherwise private content outlives the keys.
  let signed;
  try {
    if (request.method !== "GET") {
      throw new Error(`Unsupported signed method: ${request.method}`);
    }
    const { Bucket, Key } = s3Location(request.url);
    const command = new GetObjectCommand({
      Bucket,
      Key,
      Range: request.headers.get("range") || undefined,
    });
    const signedUrl = await getSignedUrl(creds.s3, command, { expiresIn: 900 });
    signed = await fetch(signedUrl, { cache: "no-store" });
  } catch {
    throw new KeysError(
      `Your saved keys for ${creds.origin} were rejected, or the store doesn't allow signed requests (CORS).`
    );
  }
  // zarrita still needs plain 404s for missing chunks.
  signed.signedBy = creds.origin;
  return signed;
}

export function setCredentials(c, remember) {
  creds = {
    s3: makeS3Client(c),
    region: c.region,
    origin: c.origin ?? null,
    credentials: c,
  };
  try {
    if (remember) sessionStorage.setItem(KEY, JSON.stringify(c));
    else sessionStorage.removeItem(KEY);
  } catch {}
  credStatus.set({ origin: creds.origin, remembered: remember });
}

export function forgetCredentials() {
  creds = null;
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
  credStatus.set(null);
}

export function setCredentialOrigin(origin) {
  // If credentials were passed before a URL was known,
  // set the origin now.
  if (!creds || creds.origin) return;
  creds.origin = origin;
  creds.credentials = { ...creds.credentials, origin };
  creds.s3 = makeS3Client(creds.credentials);
  credStatus.update((s) => s && { ...s, origin });
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) sessionStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(saved), origin }));
  } catch {}
}

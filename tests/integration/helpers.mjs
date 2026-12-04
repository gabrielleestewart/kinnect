import assert from "node:assert/strict";

try {
  process.loadEnvFile(".env");
} catch {}

export const BASE = process.env.BASE_URL ?? "http://localhost:3000";
export const ZIP = process.env.TEST_ZIP ?? "20011";
export const hasLogin = Boolean(
  process.env.TEST_EMAIL && process.env.TEST_PASSWORD
);

export async function request(path, init = {}) {
  const res = await fetch(BASE + path, { redirect: "manual", ...init });
  const text = await res.text();

  let body = null;
  try {
    body = JSON.parse(text);
  } catch {}

  return { res, body };
}

export function jsonInit(method, data) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}

export async function signIn() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const login = await fetch(
    `${supabaseUrl}/auth/v1/token?grant_type=password`,
    {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.TEST_EMAIL,
        password: process.env.TEST_PASSWORD,
      }),
    }
  );

  assert.equal(login.status, 200, "test account could not sign in");

  const session = await login.json();
  const name = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
  const value =
    "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");

  const chunks = value.match(/.{1,3180}/g);

  return chunks.length === 1
    ? `${name}=${value}`
    : chunks.map((chunk, i) => `${name}.${i}=${chunk}`).join("; ");
}

export function withCookie(cookie) {
  return (path, init = {}) =>
    request(path, {
      ...init,
      headers: { ...init.headers, Cookie: cookie },
    });
}

export async function firstPetId(offset = 0) {
  const { body } = await request(
    `/api/pets?zip=${ZIP}&radius=50&limit=${offset + 1}`
  );
  return body.pets[offset].id;
}

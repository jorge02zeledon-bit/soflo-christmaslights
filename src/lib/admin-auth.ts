/**
 * Single-owner authentication. The owner signs in with ADMIN_PASSCODE; the
 * cookie holds a SHA-256 digest of the passcode plus a fixed salt, so the
 * passcode itself is never stored in the browser. Rotating the passcode on
 * Vercel signs the owner out everywhere.
 */
export const ADMIN_COOKIE = "soflo_admin";
const SALT = "soflo-christmaslights-admin-v1";

export async function adminToken(passcode: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${SALT}:${passcode}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function isValidAdminCookie(value: string | undefined): Promise<boolean> {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode || !value) return false;
  const expected = await adminToken(passcode);
  return timingSafeEqual(expected, value);
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

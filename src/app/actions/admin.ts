"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin-auth";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const passcode = process.env.ADMIN_PASSCODE;
  const attempt = String(formData.get("passcode") ?? "").trim();
  const next = String(formData.get("next") ?? "/admin");
  if (!passcode) return { error: "ADMIN_PASSCODE is not configured on the server." };
  // Small fixed delay blunts brute-force guessing.
  await new Promise((r) => setTimeout(r, 400));
  if (!attempt || attempt !== passcode) return { error: "That passcode is not right." };
  const store = await cookies();
  store.set(ADMIN_COOKIE, await adminToken(passcode), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

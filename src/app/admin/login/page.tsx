import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Owner login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <section className="sky">
      <div className="mx-auto max-w-md px-5 py-24 sm:px-8">
        <p className="eyebrow">Owner area</p>
        <h1 className="mt-3 text-3xl font-semibold">Sign in to build quotes</h1>
        <p className="mt-3 text-sm text-mist-dim">Enter the passcode set in the ADMIN_PASSCODE environment variable.</p>
        <div className="mt-8">
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Wrong email or password.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-4">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-3xl border border-line bg-navy-2 p-8">
        <Logo />
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-gold">Office</p>
        <h1 className="font-display mt-2 text-3xl text-ink">Sign in</h1>
        <p className="mt-2 text-sm text-muted">Staff and admin only.</p>
        <label className="mt-6 block text-sm">
          Email
          <input
            name="email"
            type="email"
            required
            defaultValue="nadoninvestltd@hotmail.com"
            className="mt-1 w-full rounded-xl border border-line px-3 py-3"
          />
        </label>
        <label className="mt-4 block text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            className="mt-1 w-full rounded-xl border border-line px-3 py-3"
          />
        </label>
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
        <button
          disabled={loading}
          className="mt-6 w-full rounded-full bg-gold py-3 font-semibold text-navy"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="mt-6 text-xs text-muted">
          First login: nadoninvestltd@hotmail.com / NadonAdmin2026
          <br />
          Staff: office@nadonimportation.com / NadonStaff2026
        </p>
      </form>
    </div>
  );
}

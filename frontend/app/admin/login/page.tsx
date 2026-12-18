"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { adminFetch, setToken } from "../adminApi";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { token } = await adminFetch<{ token: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      setToken(token);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-[#6E2D1F]/15 bg-[#FFFBF2] p-8 shadow-[0_18px_40px_rgba(70,30,10,0.12)]"
      >
        <Image src="/images/eathit-logo.jpg" alt="EatHit" width={64} height={64} className="mx-auto rounded-full" />
        <h1 className="font-krisha mt-4 text-center text-5xl leading-none text-[#C33130]">Admin</h1>
        <p className="mt-2 text-center text-sm text-[#6B5E52]">Log in to manage the products notebook.</p>

        <label className="mt-6 block text-sm font-semibold" htmlFor="username">Admin ID</label>
        <input
          id="username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          className="mt-1 w-full rounded-lg border border-[#6E2D1F]/25 bg-white px-3 py-2.5 outline-none focus:border-[#C33130] focus:ring-2 focus:ring-[#C33130]/20"
        />

        <label className="mt-4 block text-sm font-semibold" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="mt-1 w-full rounded-lg border border-[#6E2D1F]/25 bg-white px-3 py-2.5 outline-none focus:border-[#C33130] focus:ring-2 focus:ring-[#C33130]/20"
        />

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-[#C33130]/10 px-3 py-2 text-sm text-[#8F1F1E]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full cursor-pointer rounded-lg bg-[#C33130] py-3 font-bold text-white transition hover:bg-[#A82827] disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Logging in\u2026" : "Log in"}
        </button>
      </form>
    </main>
  );
}

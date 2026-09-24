"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { loginAction, type AuthActionState } from "@/app/auth/actions";

// Basic email shape check for gating the submit button (server still validates).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/applications";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isValid = EMAIL_RE.test(email.trim()) && password.length > 0;

  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    loginAction,
    undefined,
  );

  return (
    <div className="w-full max-w-md">
      <h1 className="text-3xl font-thin mb-2">Log in</h1>
      <p className="text-[#a1a1aa] text-sm mb-8">
        New member?{" "}
        <Link href="/signup" className="text-[#fecb33] hover:underline">
          Apply here
        </Link>
        .
      </p>

      <form action={formAction} className="space-y-5">
        <input type="hidden" name="redirect" value={redirectTo} />

        <div>
          <label htmlFor="email" className="block text-sm mb-1 text-[#e4e4e4]">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md bg-[#1f1f22] border border-[#333] px-3 py-2 text-white focus:outline-none focus:border-[#fecb33]"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm mb-1 text-[#e4e4e4]">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md bg-[#1f1f22] border border-[#333] px-3 py-2 text-white focus:outline-none focus:border-[#fecb33]"
          />
        </div>

        {state?.error && (
          <p className="text-sm text-red-400" role="alert">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || !isValid}
          className="w-full rounded-full bg-[#fecb33] text-[#141416] font-semibold py-2.5 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:opacity-40"
        >
          {pending ? "Logging in…" : "Log in"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] bg-[#141416] text-white flex items-center justify-center px-4 py-16">
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </div>
  );
}

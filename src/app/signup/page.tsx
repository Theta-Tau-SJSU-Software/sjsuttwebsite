"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signUpAction, type AuthActionState } from "@/app/auth/actions";

// Basic email shape check for gating the submit button (server still validates).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Invite code is optional, so it does not gate the button.
  const isValid = EMAIL_RE.test(email.trim()) && password.length >= 8;

  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    signUpAction,
    undefined,
  );

  return (
    <div className="min-h-[80vh] bg-[#141416] text-white flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-thin mb-2">Apply to Theta Tau</h1>
        <p className="text-[#a1a1aa] text-sm mb-8">
          Create an account to start your application. Already have one?{" "}
          <Link href="/login" className="text-[#fecb33] hover:underline">
            Log in
          </Link>
          .
        </p>

        <form action={formAction} className="space-y-5">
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
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md bg-[#1f1f22] border border-[#333] px-3 py-2 text-white focus:outline-none focus:border-[#fecb33]"
            />
            <p className="mt-1 text-xs text-[#71717a]">At least 8 characters.</p>
          </div>

          <div>
            <label
              htmlFor="invite_code"
              className="block text-sm mb-1 text-[#e4e4e4]"
            >
              Invite code{" "}
              <span className="text-[#71717a]">(optional — for actives/officers)</span>
            </label>
            <input
              id="invite_code"
              name="invite_code"
              type="text"
              autoComplete="off"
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
            {pending ? "Creating account…" : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}

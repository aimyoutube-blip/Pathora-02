"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) return setMessage("Use at least 8 characters.");
    if (password !== confirm) return setMessage("Passwords do not match.");
    setLoading(true); setMessage("");
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw error;
      router.push("/dashboard");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to reset password."); }
    finally { setLoading(false); }
  }
  return <main className="min-h-screen bg-pearl flex items-center justify-center px-6"><form onSubmit={submit} className="w-full max-w-sm bg-white border border-sand rounded-xl p-7 shadow-warm"><Link href="/" className="font-serif text-2xl text-espresso">Pathora</Link><h1 className="font-serif text-2xl text-espresso mt-6">Set a new password</h1><p className="text-sm text-charcoal/60 mt-2">Choose a secure password for your account.</p><label className="block text-sm text-espresso mt-6">New password<input type="password" className="mt-2 w-full border border-sand rounded px-3 py-2.5" value={password} onChange={(e) => setPassword(e.target.value)} required /></label><label className="block text-sm text-espresso mt-4">Confirm password<input type="password" className="mt-2 w-full border border-sand rounded px-3 py-2.5" value={confirm} onChange={(e) => setConfirm(e.target.value)} required /></label>{message && <p className="text-sm text-red-700 mt-4">{message}</p>}<button disabled={loading} className="mt-6 w-full bg-olive text-pearl rounded py-3 font-medium disabled:opacity-60">{loading ? "Updating…" : "Update password"}</button></form></main>;
}

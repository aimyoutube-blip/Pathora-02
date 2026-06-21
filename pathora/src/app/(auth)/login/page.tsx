"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { isDemoMode } from "@/lib/config";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault(); setMessage(""); setLoading(true);
    try {
      const { error } = await createClient().auth.signInWithPassword({ email: form.email.trim(), password: form.password });
      if (error) throw error;
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in.");
    } finally { setLoading(false); }
  };

  const resetPassword = async () => {
    if (!form.email.trim()) { setMessage("Enter your email address first, then select Forgot password."); return; }
    setLoading(true); setMessage("");
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(form.email.trim(), { redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password` });
      if (error) throw error;
      setMessage("Password reset email sent. Check your inbox.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to send a reset email."); }
    finally { setLoading(false); }
  };

  return <div className="min-h-screen bg-pearl flex items-center justify-center px-6"><div className="w-full max-w-sm"><div className="text-center mb-10"><Link href="/" className="inline-flex items-center gap-2 mb-6"><div className="w-9 h-9 bg-olive rounded-lg flex items-center justify-center text-pearl font-serif">P</div><span className="font-serif text-2xl text-espresso">Pathora</span></Link><h1 className="font-serif text-2xl text-espresso">Welcome back</h1><p className="text-sm text-charcoal/60 mt-1">Sign in to your account</p></div><form onSubmit={handleSubmit} className="space-y-4"><label className="block text-xs font-medium text-charcoal/50 uppercase tracking-wide">Email<input type="email" required value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} placeholder="you@example.com" className="mt-1.5 w-full border border-sand rounded px-4 py-3 text-sm text-espresso bg-white focus:outline-none focus:border-olive" /></label><div><div className="flex items-center justify-between"><label className="block text-xs font-medium text-charcoal/50 uppercase tracking-wide">Password</label><button type="button" onClick={resetPassword} className="text-xs text-olive hover:underline">Forgot password?</button></div><div className="relative mt-1.5"><input type={showPassword ? "text" : "password"} required value={form.password} onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))} placeholder="••••••••" className="w-full border border-sand rounded px-4 py-3 pr-10 text-sm text-espresso bg-white focus:outline-none focus:border-olive" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></div>{message && <p className="text-sm text-red-700">{message}</p>}<button type="submit" disabled={loading} className="w-full bg-olive text-pearl py-3 rounded font-medium hover:bg-deep-olive transition-colors disabled:opacity-70 flex items-center justify-center gap-2">{loading ? "Signing in…" : <>Sign in <ArrowRight size={15} /></>}</button></form>{isDemoMode && <button onClick={() => router.push("/dashboard")} className="mt-4 w-full border border-sand text-charcoal/70 py-3 rounded font-medium text-sm hover:border-olive">Continue with demo profile</button>}<p className="text-center text-sm text-charcoal/50 mt-6">Do not have an account? <Link href="/signup" className="text-olive font-medium hover:underline">Create one</Link></p></div></div>;
}

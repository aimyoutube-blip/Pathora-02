"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const passwordStrength = form.password.length >= 10 ? "strong" : form.password.length >= 8 ? "good" : "weak";
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault(); setMessage("");
    if (form.password.length < 8) { setMessage("Use at least 8 characters for your password."); return; }
    setLoading(true);
    try {
      const { data, error } = await createClient().auth.signUp({
        email: form.email.trim(), password: form.password,
        options: { data: { full_name: form.name.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding` },
      });
      if (error) throw error;
      if (!data.session) setMessage("Check your inbox to confirm your email, then return to Pathora.");
      else { router.push("/onboarding"); router.refresh(); }
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to create your account."); }
    finally { setLoading(false); }
  }
  return <div className="min-h-screen bg-pearl flex items-center justify-center px-6 py-10"><div className="w-full max-w-sm"><div className="text-center mb-10"><Link href="/" className="inline-flex items-center gap-2 mb-6"><div className="w-9 h-9 bg-olive rounded-lg flex items-center justify-center text-pearl font-serif">P</div><span className="font-serif text-2xl text-espresso">Pathora</span></Link><h1 className="font-serif text-2xl text-espresso">Create your account</h1><p className="text-sm text-charcoal/60 mt-1">Start finding the roles that genuinely fit you</p></div><form onSubmit={handleSubmit} className="space-y-4"><label className="block text-xs font-medium text-charcoal/50 uppercase tracking-wide">Full name<input type="text" required value={form.name} onChange={(event) => setForm((value) => ({ ...value, name: event.target.value }))} placeholder="Your name" className="mt-1.5 w-full border border-sand rounded px-4 py-3 text-sm text-espresso bg-white focus:outline-none focus:border-olive" /></label><label className="block text-xs font-medium text-charcoal/50 uppercase tracking-wide">Email<input type="email" required value={form.email} onChange={(event) => setForm((value) => ({ ...value, email: event.target.value }))} placeholder="you@example.com" className="mt-1.5 w-full border border-sand rounded px-4 py-3 text-sm text-espresso bg-white focus:outline-none focus:border-olive" /></label><div><label className="block text-xs font-medium text-charcoal/50 uppercase tracking-wide">Password</label><div className="relative mt-1.5"><input type={showPassword ? "text" : "password"} required minLength={8} value={form.password} onChange={(event) => setForm((value) => ({ ...value, password: event.target.value }))} placeholder="At least 8 characters" className="w-full border border-sand rounded px-4 py-3 pr-10 text-sm text-espresso bg-white focus:outline-none focus:border-olive" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>{form.password && <p className="text-xs text-charcoal/50 mt-1.5">Password strength: <span className="text-olive font-medium">{passwordStrength}</span></p>}</div>{message && <p className="text-sm text-red-700">{message}</p>}<button type="submit" disabled={loading} className="w-full bg-olive text-pearl py-3 rounded font-medium hover:bg-deep-olive disabled:opacity-70 flex items-center justify-center gap-2">{loading ? "Creating account…" : <>Create account <ArrowRight size={15} /></>}</button></form><p className="text-center text-sm text-charcoal/50 mt-6">Already have an account? <Link href="/login" className="text-olive font-medium hover:underline">Sign in</Link></p></div></div>;
}

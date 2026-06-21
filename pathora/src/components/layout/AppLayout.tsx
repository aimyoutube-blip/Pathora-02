"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, FileText, Search, ClipboardList, User, Settings, LogOut, ChevronRight, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/browser";
import { isDemoMode } from "@/lib/config";

type Viewer = { name: string; email: string };
const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }, { href: "/cv", label: "My CV", icon: FileText },
  { href: "/jobs", label: "Find Jobs", icon: Search }, { href: "/applications", label: "Applications", icon: ClipboardList },
  { href: "/profile", label: "Profile", icon: User }, { href: "/settings", label: "Settings", icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const [viewer, setViewer] = useState<Viewer>(isDemoMode ? { name: "Pathora Demo", email: "Demo profile" } : { name: "Your Pathora", email: "" });
  useEffect(() => { if (isDemoMode) return; let active = true; createClient().auth.getUser().then(({ data }) => { if (!active || !data.user) return; setViewer({ name: data.user.user_metadata?.full_name || data.user.email?.split("@")[0] || "Your Pathora", email: data.user.email || "" }); }); return () => { active = false; }; }, []);
  const initials = useMemo(() => viewer.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "P", [viewer.name]);
  async function signOut() { if (!isDemoMode) await createClient().auth.signOut(); router.push("/login"); router.refresh(); }
  return <div className="min-h-screen bg-pearl"><aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-espresso flex-col z-30"><div className="px-6 py-7"><Link href="/dashboard" className="flex items-center gap-2"><div className="w-8 h-8 bg-olive rounded-lg flex items-center justify-center text-pearl font-serif">P</div><span className="font-serif text-xl text-pearl">Pathora</span></Link><p className="text-pearl/40 text-xs mt-1 ml-10">Your path to the right role</p></div><nav className="flex-1 px-3 py-3 space-y-1">{navItems.map(({ href, label, icon: Icon }) => { const active = pathname === href || pathname.startsWith(`${href}/`); return <Link key={href} href={href} className={cn("flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors", active ? "bg-white/10 text-pearl" : "text-pearl/55 hover:text-pearl hover:bg-white/5")}><Icon size={16} strokeWidth={active ? 2 : 1.5} /><span>{label}</span>{active && <ChevronRight size={12} className="ml-auto opacity-60" />}</Link>; })}</nav><div className="px-3 py-4 border-t border-white/10 space-y-1"><div className="px-3 py-2 flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-olive/30 flex items-center justify-center text-pearl text-xs font-serif">{initials}</div><div className="flex-1 min-w-0"><p className="text-pearl text-xs font-medium truncate">{viewer.name}</p><p className="text-pearl/40 text-xs truncate">{viewer.email}</p></div></div><button onClick={signOut} className="flex items-center gap-3 w-full px-3 py-2 text-pearl/50 hover:text-pearl/80 text-sm rounded transition-colors"><LogOut size={15} /><span>Sign out</span></button></div></aside><div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-espresso h-14 flex items-center justify-between px-4 border-b border-white/10"><Link href="/dashboard" className="flex items-center gap-2"><div className="w-7 h-7 bg-olive rounded flex items-center justify-center text-pearl font-serif">P</div><span className="font-serif text-lg text-pearl">Pathora</span></Link><Bell size={18} className="text-pearl/70" /></div><nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-espresso border-t border-white/10 flex">{navItems.slice(0, 5).map(({ href, label, icon: Icon }) => { const active = pathname === href || pathname.startsWith(`${href}/`); return <Link key={href} href={href} className={cn("flex-1 flex flex-col items-center gap-1 py-2.5 text-xs", active ? "text-olive" : "text-pearl/50")}><Icon size={18} strokeWidth={active ? 2 : 1.5} /><span className="text-[10px]">{label}</span></Link>; })}</nav><main className="lg:ml-64 min-h-screen pt-14 lg:pt-0 pb-20 lg:pb-0">{children}</main></div>;
}

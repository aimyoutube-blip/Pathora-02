"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, FileText, Sparkles, Clock3 } from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { ScoreRing, StatCard, EmptyState } from "@/components/ui";
import { requestJson } from "@/lib/client-api";
import type { JobMatch } from "@/types";

type Cv = { id: string; health_score?: { overall?: number }; parsed_data?: { full_name?: string } };
type Application = { id: string; status: string; job_data: { title?: string; employer?: string }; match_score?: number; created_at: string };

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cv, setCv] = useState<Cv | null>(null);
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => { let active = true; Promise.all([
    requestJson<{ cvs: Cv[] }>("/api/cv"),
    requestJson<{ jobs: JobMatch[] }>("/api/jobs/matches"),
    requestJson<{ applications: Application[] }>("/api/applications"),
  ]).then(([cvs, jobs, apps]) => { if (!active) return; setCv(cvs.cvs[0] || null); setMatches(jobs.jobs || []); setApplications(apps.applications || []); }).catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load your dashboard."); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);

  const topMatch = matches[0];
  const prepared = applications.filter((item) => ["ready", "preparing"].includes(item.status)).length;
  const submitted = applications.filter((item) => ["submitted", "user_confirmed"].includes(item.status)).length;

  return <AppLayout><div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 lg:py-10">{loading ? <p className="text-charcoal/60">Loading your Pathora…</p> : error ? <div className="bg-red-50 border border-red-200 rounded-lg p-5 text-red-700">{error}</div> : <><header className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8"><div><p className="text-xs uppercase tracking-widest text-olive font-semibold">Career concierge</p><h1 className="font-serif text-3xl text-espresso mt-2">{cv?.parsed_data?.full_name ? `Welcome, ${cv.parsed_data.full_name.split(" ")[0]}` : "Your Pathora dashboard"}</h1><p className="text-charcoal/60 mt-2">See what is ready, what needs attention, and where to focus next.</p></div><Link href="/jobs" className="inline-flex items-center justify-center gap-2 bg-olive text-pearl px-4 py-2.5 rounded font-medium text-sm">Find best matches <ArrowRight size={15} /></Link></header>{!cv ? <div className="bg-white border border-sand rounded-xl shadow-warm"><EmptyState icon={<FileText size={28} />} title="Start with your CV" description="Upload your CV to unlock a private health check and personalised job matching." action={<Link href="/onboarding" className="bg-olive text-pearl px-5 py-2.5 rounded text-sm font-medium">Upload CV</Link>} /></div> : <><section className="grid grid-cols-2 lg:grid-cols-4 gap-4"><StatCard label="CV health" value={`${cv.health_score?.overall ?? "–"}`} sub="/100" icon={<FileText size={17} />} /><StatCard label="Strong matches" value={matches.filter((job) => job.match_score >= 75).length} sub="this week" icon={<Sparkles size={17} />} /><StatCard label="Ready to apply" value={prepared} sub="prepared" icon={<BriefcaseBusiness size={17} />} /><StatCard label="Submitted" value={submitted} sub="tracked" icon={<Clock3 size={17} />} /></section><section className="mt-8 grid lg:grid-cols-[1.25fr_.75fr] gap-6"><div className="bg-white border border-sand rounded-xl shadow-warm p-6">{topMatch ? <><div className="flex gap-5 justify-between"><div><p className="text-xs uppercase tracking-widest text-olive font-semibold">Your best match today</p><h2 className="font-serif text-2xl text-espresso mt-2">{topMatch.title}</h2><p className="text-sm text-charcoal/60 mt-1">{topMatch.employer} · {topMatch.location}</p><div className="mt-5 space-y-2">{topMatch.match_explanation.strong_reasons.slice(0, 2).map((reason) => <p key={reason} className="text-sm text-charcoal/70 flex gap-2"><span className="text-olive">✓</span>{reason}</p>)}</div></div><ScoreRing score={topMatch.match_score} size={86} /></div><div className="mt-6 flex gap-3"><Link href={`/jobs/${topMatch.id}`} className="bg-olive text-pearl px-4 py-2.5 rounded text-sm font-medium">View match</Link><Link href="/jobs" className="border border-sand text-espresso px-4 py-2.5 rounded text-sm font-medium">All matches</Link></div></> : <EmptyState title="No live matches yet" description="Once Pathora has job sources to search, your best matches will appear here." action={<Link href="/profile" className="text-olive font-medium text-sm">Check your job preferences</Link>} />}</div><div className="bg-espresso rounded-xl p-6 text-pearl"><p className="text-xs uppercase tracking-widest text-olive font-semibold">Suggested next action</p><h2 className="font-serif text-2xl mt-3">Keep your profile current.</h2><p className="text-pearl/65 text-sm mt-3">Your match score becomes more meaningful when your CV and role preferences are specific and up to date.</p><Link href="/cv" className="inline-flex items-center gap-2 mt-6 text-pearl border-b border-olive pb-1 text-sm">Review CV health <ArrowRight size={14} /></Link></div></section>{applications.length > 0 && <section className="mt-8"><div className="flex justify-between items-center"><h2 className="font-serif text-xl text-espresso">Recent applications</h2><Link href="/applications" className="text-olive text-sm font-medium">View tracker</Link></div><div className="mt-3 bg-white border border-sand rounded-xl overflow-hidden">{applications.slice(0, 4).map((item) => <div key={item.id} className="flex items-center justify-between gap-4 px-5 py-4 border-b border-sand last:border-0"><div><p className="font-medium text-espresso text-sm">{item.job_data.title || "Application"}</p><p className="text-xs text-charcoal/55 mt-0.5">{item.job_data.employer || "Employer"}</p></div><span className="text-xs bg-sand px-2.5 py-1 rounded-full text-charcoal/70 capitalize">{item.status.replace("_", " ")}</span></div>)}</div></section>}</>}</>}</div></AppLayout>;
}

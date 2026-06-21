"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, FileText, Upload, X } from "lucide-react";
import type { ParsedCV } from "@/types";
import { uploadFile, requestJson } from "@/lib/client-api";
import { isDemoMode } from "@/lib/config";

const steps = ["Upload CV", "Career preferences", "Ready"];
type UploadedCv = { id: string; original_filename: string; parsed_data: ParsedCV; health_score: { overall: number } };

function splitValues(value: string) { return value.split(",").map((item) => item.trim()).filter(Boolean); }

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [allowAi, setAllowAi] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState<UploadedCv | null>(null);
  const [message, setMessage] = useState("");
  const [preferences, setPreferences] = useState({ roles: "", industries: "", locations: "", minSalary: "", workPattern: "hybrid" });
  const [saving, setSaving] = useState(false);

  async function upload() {
    if (!file) return;
    setUploading(true); setMessage("");
    try {
      const formData = new FormData(); formData.append("file", file); formData.append("allowAi", String(allowAi));
      const result = await uploadFile<{ cv: UploadedCv }>("/api/cv/upload", formData);
      setUploaded(result.cv); setStep(1);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to analyse your CV."); }
    finally { setUploading(false); }
  }

  async function savePreferences() {
    setSaving(true); setMessage("");
    try {
      await requestJson("/api/preferences", { method: "PUT", body: JSON.stringify({
        target_roles: splitValues(preferences.roles), target_industries: splitValues(preferences.industries), preferred_locations: splitValues(preferences.locations),
        min_salary: preferences.minSalary ? Number(preferences.minSalary) : null, work_pattern: [preferences.workPattern], employment_types: ["Full-time"],
      }) });
      await requestJson("/api/profile", { method: "PATCH", body: JSON.stringify({ onboarding_complete: true }) });
      setStep(2);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save preferences."); }
    finally { setSaving(false); }
  }

  if (isDemoMode) return <main className="min-h-screen bg-pearl flex items-center justify-center px-6"><div className="max-w-lg text-center"><div className="w-12 h-12 bg-olive text-pearl rounded-xl mx-auto flex items-center justify-center font-serif text-xl">P</div><h1 className="font-serif text-3xl text-espresso mt-5">Explore the Pathora demo</h1><p className="text-charcoal/60 mt-3">Demo mode does not accept real CVs or personal data.</p><button onClick={() => router.push("/dashboard")} className="mt-7 bg-olive text-pearl px-6 py-3 rounded font-medium">Open demo dashboard</button></div></main>;

  return <main className="min-h-screen bg-pearl"><header className="bg-espresso px-6 py-4 flex items-center justify-between"><Link href="/" className="font-serif text-pearl text-xl">Pathora</Link><Link href="/dashboard" className="text-pearl/60 hover:text-pearl text-sm">Finish later</Link></header><div className="bg-white border-b border-sand"><div className="max-w-3xl mx-auto px-6 py-4 flex gap-2">{steps.map((label, index) => <div key={label} className="flex-1 flex items-center gap-2"><span className={`w-7 h-7 rounded-full text-xs flex items-center justify-center ${index < step ? "bg-olive text-pearl" : index === step ? "bg-espresso text-pearl" : "bg-sand text-charcoal/50"}`}>{index < step ? <Check size={14} /> : index + 1}</span><span className={`hidden sm:block text-xs ${index === step ? "text-espresso font-medium" : "text-charcoal/50"}`}>{label}</span>{index < steps.length - 1 && <span className="flex-1 border-t border-sand" />}</div>)}</div></div><section className="max-w-2xl mx-auto px-6 py-12">{step === 0 && <div><div className="text-center mb-8"><p className="text-xs uppercase tracking-widest font-semibold text-olive">Step 1</p><h1 className="font-serif text-3xl text-espresso mt-2">Upload your CV</h1><p className="text-charcoal/60 mt-2">Pathora will extract your experience and build a private job-search profile.</p></div><div className="bg-white border border-sand rounded-xl p-6 shadow-warm"><label className="block border-2 border-dashed border-sand hover:border-olive rounded-xl p-9 text-center cursor-pointer"><input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={(event) => setFile(event.target.files?.[0] || null)} /><Upload className="mx-auto text-olive" size={26} />{file ? <><p className="font-medium text-espresso mt-3">{file.name}</p><p className="text-xs text-charcoal/50 mt-1">{Math.round(file.size / 1024)} KB</p></> : <><p className="font-medium text-espresso mt-3">Drop a PDF or DOCX CV here</p><p className="text-sm text-charcoal/50 mt-1">Maximum 10 MB</p></>}</label>{file && <button onClick={() => setFile(null)} className="mt-2 text-xs text-charcoal/50 hover:text-red-700 flex gap-1 items-center"><X size={12} /> Remove file</button>}<label className="flex gap-3 mt-6 text-sm text-charcoal/70 items-start"><input type="checkbox" checked={allowAi} onChange={(event) => setAllowAi(event.target.checked)} className="mt-1 accent-olive" /><span><strong className="text-espresso">Use AI to analyse this CV</strong><br />Optional. Without this, Pathora uses a local rules-based review. We never invent information.</span></label>{message && <p className="text-sm text-red-700 mt-4">{message}</p>}<button onClick={upload} disabled={!file || uploading} className="mt-6 w-full bg-olive text-pearl rounded py-3 font-medium disabled:opacity-50">{uploading ? "Reading your CV…" : "Analyse my CV"}</button></div></div>}{step === 1 && <div><div className="text-center mb-8"><p className="text-xs uppercase tracking-widest font-semibold text-olive">Step 2</p><h1 className="font-serif text-3xl text-espresso mt-2">What are you looking for?</h1><p className="text-charcoal/60 mt-2">We use these preferences to rank roles honestly, not just broadly.</p></div>{uploaded && <div className="bg-olive/8 border border-olive/15 rounded-lg p-4 mb-6 text-sm"><div className="flex items-center gap-2 text-deep-olive font-medium"><FileText size={16} /> CV analysed — health score {uploaded.health_score?.overall ?? "–"}/100</div><p className="text-charcoal/60 mt-1">We found {uploaded.parsed_data.skills?.length || 0} skills and {uploaded.parsed_data.experience?.length || 0} experience entries. You can edit these later.</p></div>}<div className="bg-white border border-sand rounded-xl p-6 space-y-5 shadow-warm"><Field label="Target roles" value={preferences.roles} onChange={(value) => setPreferences({ ...preferences, roles: value })} placeholder="e.g. Marketing Executive, Health Communications Officer" /><Field label="Industries" value={preferences.industries} onChange={(value) => setPreferences({ ...preferences, industries: value })} placeholder="e.g. Healthcare, Dental, Public Health" /><Field label="Preferred locations" value={preferences.locations} onChange={(value) => setPreferences({ ...preferences, locations: value })} placeholder="e.g. London, Manchester, Remote" /><Field label="Minimum salary (optional)" type="number" value={preferences.minSalary} onChange={(value) => setPreferences({ ...preferences, minSalary: value })} placeholder="e.g. 32000" /><label className="block text-sm text-espresso font-medium">Work pattern<select value={preferences.workPattern} onChange={(event) => setPreferences({ ...preferences, workPattern: event.target.value })} className="mt-2 block w-full border border-sand bg-pearl rounded px-3 py-2.5 text-sm"><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">On-site</option><option value="any">Any</option></select></label>{message && <p className="text-sm text-red-700">{message}</p>}<button onClick={savePreferences} disabled={saving} className="w-full bg-olive text-pearl rounded py-3 font-medium disabled:opacity-50">{saving ? "Saving preferences…" : "Find my best matches"}</button></div></div>}{step === 2 && <div className="text-center py-12"><div className="w-16 h-16 bg-olive/15 rounded-full mx-auto flex items-center justify-center"><Check size={30} className="text-olive" /></div><h1 className="font-serif text-3xl text-espresso mt-6">Your Pathora is ready</h1><p className="text-charcoal/60 mt-3">Your CV and preferences are saved. Next, see the roles that fit your profile best.</p><button onClick={() => router.push("/dashboard")} className="mt-8 bg-olive text-pearl px-6 py-3 rounded font-medium">Open my dashboard</button></div>}</section></main>;
}

function Field({ label, value, onChange, placeholder, type = "text" }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; type?: string }) { return <label className="block text-sm text-espresso font-medium">{label}<input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-2 block w-full border border-sand bg-pearl rounded px-3 py-2.5 text-sm font-normal focus:outline-none focus:border-olive" /></label>; }

import Link from "next/link";
import { ArrowRight, CheckCircle2, Upload, Search, Sparkles, BarChart3, Shield } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-pearl font-sans">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-pearl/90 backdrop-blur-sm border-b border-sand">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-olive rounded flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M3 9C3 9 5 5 9 5C13 5 15 9 15 9" stroke="#F7F4EE" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M9 5V15" stroke="#F7F4EE" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="9" cy="14" r="2" fill="#F7F4EE"/>
              </svg>
            </div>
            <span className="font-serif text-xl text-espresso">Pathora</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#how" className="text-sm text-charcoal/60 hover:text-espresso transition-colors">How it works</a>
            <a href="#features" className="text-sm text-charcoal/60 hover:text-espresso transition-colors">Features</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-sm font-medium text-espresso hover:text-olive transition-colors hidden sm:block">
              Sign in
            </Link>
            <Link href="/dashboard" className="bg-olive text-pearl px-5 py-2 rounded text-sm font-medium hover:bg-deep-olive transition-colors">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-olive/10 text-deep-olive text-xs font-medium px-4 py-2 rounded-full mb-8">
            <Sparkles size={12} />
            <span>AI-powered career matching — designed with integrity</span>
          </div>
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl text-espresso leading-tight tracking-tight mb-6">
            Stop guessing.<br />
            <span className="text-olive">Find the roles</span><br />
            that genuinely fit you.
          </h1>
          <p className="text-lg md:text-xl text-charcoal/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Pathora analyses your CV, identifies what is holding it back, finds your strongest job matches, and prepares tailored applications in minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
            <Link href="/dashboard" className="bg-olive text-pearl px-8 py-4 rounded text-base font-medium hover:bg-deep-olive transition-colors flex items-center gap-2">
              Analyse My CV <ArrowRight size={16} />
            </Link>
            <a href="#how" className="border border-espresso text-espresso px-8 py-4 rounded text-base font-medium hover:bg-sand transition-colors">
              See How It Works
            </a>
          </div>
          <div className="flex items-center justify-center gap-8 text-sm text-charcoal/50">
            {["No CV spam", "Transparent match scores", "Honest AI — no invented content"].map(t => (
              <div key={t} className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-olive" />
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preview */}
      <section className="pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white border border-sand rounded-xl shadow-elevated overflow-hidden">
            <div className="bg-espresso px-4 py-3 flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                <div className="w-3 h-3 rounded-full bg-olive/60" />
              </div>
              <div className="flex-1 bg-white/10 rounded text-xs text-pearl/50 px-3 py-1 text-center max-w-xs mx-auto">
                pathora.com/dashboard
              </div>
            </div>
            <div className="p-6 bg-pearl">
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: "CV Health Score", value: "74", unit: "/100", color: "text-bronze" },
                  { label: "New Matches", value: "6", unit: "this week", color: "text-deep-olive" },
                  { label: "Applications", value: "3", unit: "in progress", color: "text-espresso" },
                ].map(s => (
                  <div key={s.label} className="bg-white border border-sand rounded-lg p-4">
                    <p className="text-xs text-charcoal/50 mb-2">{s.label}</p>
                    <p className={`font-serif text-3xl ${s.color}`}>{s.value}<span className="text-sm font-sans text-charcoal/40 ml-1">{s.unit}</span></p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-sand rounded-lg p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-olive mb-4">Your Best Match Today</p>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-lg text-espresso">Healthcare Marketing Manager</h3>
                    <p className="text-sm text-charcoal/60 mt-1">Bupa UK · London · Hybrid · £52,000–£62,000</p>
                  </div>
                  <div className="bg-olive/10 text-deep-olive text-lg font-serif font-medium px-4 py-2 rounded-lg shrink-0">91%</div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button className="bg-olive text-pearl text-xs py-2 px-4 rounded font-medium">Tailor CV</button>
                  <button className="border border-espresso text-espresso text-xs py-2 px-4 rounded font-medium">View Job</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20 px-6 bg-espresso">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-olive/70 mb-3">How Pathora works</p>
            <h2 className="font-serif text-4xl text-pearl">Your path to the right role</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { n: "1", icon: <Upload size={20} />, title: "Upload your CV", desc: "PDF or Word. We extract and structure everything — experience, skills, and achievements." },
              { n: "2", icon: <BarChart3 size={20} />, title: "Get your health score", desc: "A detailed breakdown of what is working and what is weakening your applications." },
              { n: "3", icon: <Search size={20} />, title: "Find your best matches", desc: "Every job gets a transparent match score with clear explanations — no black box." },
              { n: "4", icon: <Sparkles size={20} />, title: "Apply with confidence", desc: "Tailored CV, cover letter, and answers — built from what you have genuinely done." },
            ].map(step => (
              <div key={step.n}>
                <div className="w-10 h-10 bg-olive/20 rounded-lg flex items-center justify-center text-olive mb-4">{step.icon}</div>
                <div className="text-xs font-sans text-pearl/30 mb-2">Step {step.n}</div>
                <h3 className="font-serif text-pearl text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-pearl/60 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-xs font-sans font-semibold uppercase tracking-widest text-olive mb-3">What Pathora does</p>
            <h2 className="font-serif text-4xl text-espresso">Built for every stage of your search</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Know exactly what your CV is missing", desc: "Identify weak wording, missing keywords, unclear experience, and ATS issues — with specific fixes.", icon: "📋" },
              { title: "See the jobs you are actually suited to", desc: "Every role gets a transparent match score based on your skills, experience, location, and eligibility.", icon: "🎯" },
              { title: "Make every application feel personal", desc: "Build a job-specific CV, cover letter, and application answers — without inventing anything.", icon: "✍️" },
              { title: "Keep every application organised", desc: "Track jobs, deadlines, tailored CVs, status, and interviews in one premium workspace.", icon: "📁" },
            ].map(f => (
              <div key={f.title} className="bg-white border border-sand rounded-lg p-6 shadow-warm hover:shadow-card transition-shadow duration-200">
                <div className="text-2xl mb-4">{f.icon}</div>
                <h3 className="font-serif text-xl text-espresso mb-2">{f.title}</h3>
                <p className="text-sm text-charcoal/60 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-20 px-6 bg-sand/40">
        <div className="max-w-4xl mx-auto text-center">
          <Shield size={32} className="text-olive mx-auto mb-6" />
          <h2 className="font-serif text-4xl text-espresso mb-4">Built with integrity</h2>
          <p className="text-lg text-charcoal/60 mb-10 max-w-2xl mx-auto">
            Pathora never invents qualifications, sends spam applications, or makes false submission claims.
          </p>
          <div className="grid sm:grid-cols-3 gap-6 text-left">
            {[
              { title: "No invented content", desc: "We improve how your genuine experience is presented. We never add qualifications or achievements you do not have." },
              { title: "No false submission claims", desc: "We only confirm a submitted application when we have a verified response from the employer's system." },
              { title: "Your data, your control", desc: "Download or delete your data at any time. We do not share your information with employers without your explicit action." },
            ].map(t => (
              <div key={t.title} className="bg-white border border-sand rounded-lg p-5 shadow-warm">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={16} className="text-olive shrink-0" />
                  <h4 className="font-serif text-base text-espresso">{t.title}</h4>
                </div>
                <p className="text-sm text-charcoal/60 leading-relaxed">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-espresso">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-serif text-5xl text-pearl mb-4">Your path to the right role.</h2>
          <p className="text-pearl/60 text-lg mb-8">
            Upload your CV once. Find the jobs you genuinely fit. Apply with confidence.
          </p>
          <Link href="/dashboard" className="inline-flex items-center gap-2 bg-olive text-pearl px-8 py-4 rounded font-medium hover:bg-deep-olive transition-colors">
            Analyse My CV <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-espresso border-t border-white/10 py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-olive/70 rounded flex items-center justify-center">
              <svg width="13" height="13" viewBox="0 0 18 18" fill="none">
                <path d="M3 9C3 9 5 5 9 5C13 5 15 9 15 9" stroke="#F7F4EE" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M9 5V15" stroke="#F7F4EE" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="9" cy="14" r="2" fill="#F7F4EE"/>
              </svg>
            </div>
            <span className="font-serif text-pearl/60 text-sm">Pathora</span>
          </div>
          <p className="text-pearl/30 text-xs">Match scores are guidance tools, not guarantees of interviews or employment.</p>
          <div className="flex gap-5 text-xs text-pearl/40">
            <a href="#" className="hover:text-pearl/70 transition-colors">Privacy</a>
            <a href="#" className="hover:text-pearl/70 transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

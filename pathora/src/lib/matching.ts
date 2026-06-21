import type { CareerPreferences, Job, JobMatch, MatchExplanation, ParsedCV } from "@/types";

const STOP_WORDS = new Set(["and", "the", "with", "for", "of", "in", "to", "a", "an", "or", "at", "on", "from", "is", "are", "you", "your", "will", "our", "we", "as", "be", "this", "that", "have", "has", "years", "year", "experience", "required", "preferred", "role", "work"]);

function normalise(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9+#.&/\- ]/g, " ").replace(/\s+/g, " ").trim();
}

function tokens(value: string) {
  return normalise(value).split(" ").filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function includesPhrase(haystack: string, phrase: string) {
  const needle = normalise(phrase);
  if (!needle) return false;
  if (haystack.includes(needle)) return true;
  const words = tokens(needle);
  return words.length > 0 && words.every((word) => haystack.includes(word));
}

function clamp(value: number) { return Math.max(0, Math.min(100, Math.round(value))); }

function sourceText(cv: ParsedCV) {
  return normalise([
    cv.summary,
    ...cv.skills,
    ...cv.certifications,
    ...cv.languages,
    ...(cv.achievements || []),
    ...cv.experience.flatMap((item) => [item.title, item.company, item.description, ...(item.achievements || [])]),
    ...cv.education.flatMap((item) => [item.degree, item.field, item.institution]),
  ].filter(Boolean).join(" "));
}

function requirementMatch(text: string, requirement: string) {
  const terms = tokens(requirement);
  if (terms.length === 0) return 0.5;
  const matches = terms.filter((term) => text.includes(term)).length;
  return matches / terms.length;
}

function keywordScore(text: string, job: Job) {
  const all = [...job.requirements, ...job.preferred, job.title, job.industry];
  const keywordSet = Array.from(new Set(all.flatMap((item) => tokens(item)))).slice(0, 70);
  if (keywordSet.length === 0) return { score: 65, matched: 0, total: 0 };
  const matched = keywordSet.filter((keyword) => text.includes(keyword));
  return { score: (matched.length / keywordSet.length) * 100, matched: matched.length, total: keywordSet.length };
}

function seniorityScore(cv: ParsedCV, job: Job) {
  const profile = normalise(`${cv.seniority} ${cv.summary} ${cv.experience.map((item) => item.title).join(" ")}`);
  const target = normalise(job.seniority);
  if (!target) return 65;
  if (target.includes("entry") || target.includes("junior")) return /graduate|junior|assistant|entry|intern/.test(profile) ? 95 : 70;
  if (target.includes("senior") || target.includes("head") || target.includes("director")) return /senior|head|director|lead|manager/.test(profile) ? 82 : 42;
  if (target.includes("mid")) return /manager|specialist|executive|lead|mid/.test(profile) ? 85 : 62;
  return 65;
}

function locationScore(preferences: CareerPreferences | null, job: Job) {
  if (!preferences) return 65;
  if (preferences.work_pattern.includes("any") || preferences.work_pattern.includes(job.work_pattern)) return job.work_pattern === "remote" ? 100 : 85;
  if (job.work_pattern === "remote" && preferences.work_pattern.includes("remote")) return 100;
  const locations = preferences.preferred_locations || [];
  const locationsMatch = locations.some((location) => includesPhrase(normalise(job.location), location));
  if (locationsMatch) return 90;
  return preferences.willing_to_relocate ? 58 : 30;
}

function salaryScore(preferences: CareerPreferences | null, job: Job) {
  if (!preferences?.min_salary || (!job.salary_min && !job.salary_max)) return 65;
  const jobMaximum = job.salary_max || job.salary_min || 0;
  const jobMinimum = job.salary_min || jobMaximum;
  if (jobMaximum >= preferences.min_salary) return jobMinimum >= preferences.min_salary ? 100 : 78;
  return 20;
}

function industryScore(preferences: CareerPreferences | null, cv: ParsedCV, job: Job) {
  const desired = preferences?.target_industries || [];
  if (desired.length > 0 && desired.some((industry) => includesPhrase(normalise(job.industry), industry))) return 100;
  if (cv.industry && includesPhrase(normalise(job.industry), cv.industry)) return 85;
  return desired.length === 0 ? 65 : 42;
}

function eligibilityScore(preferences: CareerPreferences | null, job: Job) {
  const text = normalise(`${job.description} ${job.requirements.join(" ")}`);
  const sponsorshipMentioned = /sponsor|right to work|right-to-work|visa/.test(text);
  if (preferences?.requires_sponsorship && /no sponsorship|cannot sponsor|without sponsorship/.test(text)) return 0;
  if (sponsorshipMentioned && !preferences?.right_to_work && preferences?.requires_sponsorship === undefined) return 55;
  return 90;
}

export function calculateJobMatch(job: Job, cv: ParsedCV, preferences: CareerPreferences | null): JobMatch {
  const text = sourceText(cv);
  const reqScores = job.requirements.map((requirement) => requirementMatch(text, requirement));
  const coreSkills = reqScores.length ? (reqScores.reduce((a, b) => a + b, 0) / reqScores.length) * 100 : 65;
  const primaryTitle = normalise(`${job.title} ${job.description}`);
  const experienceScore = cv.experience.length === 0 ? 35 : Math.max(42, Math.min(95, 42 + requirementMatch(text, primaryTitle) * 45 + Math.min(cv.experience.length, 4) * 4));
  const keyword = keywordScore(text, job);
  const breakdown = {
    eligibility: eligibilityScore(preferences, job),
    core_skills: clamp(coreSkills),
    experience: clamp(experienceScore),
    seniority: seniorityScore(cv, job),
    industry: industryScore(preferences, cv, job),
    location: locationScore(preferences, job),
    salary: salaryScore(preferences, job),
    keywords: clamp(keyword.score),
  };
  const weighted =
    breakdown.eligibility * 0.2 + breakdown.core_skills * 0.2 + breakdown.experience * 0.2 +
    breakdown.seniority * 0.1 + breakdown.industry * 0.1 + breakdown.location * 0.1 +
    breakdown.salary * 0.05 + breakdown.keywords * 0.05;

  const hardFail = breakdown.eligibility === 0 || (preferences?.min_salary && breakdown.salary === 20 && !preferences.willing_to_relocate && job.salary_max && job.salary_max < preferences.min_salary);
  const score = hardFail ? Math.min(49, weighted) : weighted;
  const missing = job.requirements.filter((requirement, index) => (reqScores[index] ?? 0) < 0.5).slice(0, 5);
  const matched = job.requirements.filter((requirement, index) => (reqScores[index] ?? 0) >= 0.7).slice(0, 5);
  const transferable = cv.skills.filter((skill) => tokens(skill).some((token) => normalise(`${job.title} ${job.description}`).includes(token))).slice(0, 5);
  const strongReasons: string[] = [];
  if (breakdown.core_skills >= 70) strongReasons.push(`${matched.length || "Several"} core requirement${matched.length === 1 ? "" : "s"} align with your CV.`);
  if (breakdown.industry >= 80) strongReasons.push("Your background or stated preferences align with this industry.");
  if (breakdown.location >= 80) strongReasons.push("The location and working pattern match your preferences.");
  if (breakdown.salary >= 78) strongReasons.push("The published salary aligns with your minimum expectation.");
  if (!strongReasons.length) strongReasons.push("This role shares some transferable skills with your profile.");
  const concerns: string[] = [];
  if (breakdown.eligibility < 55) concerns.push("The job description may contain an eligibility or sponsorship restriction.");
  if (breakdown.location < 55) concerns.push("The location or work pattern may not match your preferences.");
  if (breakdown.salary < 50) concerns.push("The published salary appears below your minimum preference.");
  if (breakdown.seniority < 55) concerns.push("The seniority level may be a stretch based on the current CV.");

  const explanation: MatchExplanation = {
    strong_reasons: strongReasons,
    weak_areas: missing.slice(0, 3),
    missing_requirements: missing,
    transferable_strengths: transferable,
    concerns,
    score_breakdown: breakdown,
    keywords_matched: keyword.matched,
    keywords_total: keyword.total,
  };
  return { ...job, match_score: clamp(score), match_explanation: explanation };
}

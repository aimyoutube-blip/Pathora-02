import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import type { CVHealthScore, CVIssue, ParsedCV } from "@/types";

const MAX_CV_TEXT_LENGTH = 45000;

export async function extractCvText(file: File): Promise<string> {
  const fileName = file.name.toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());

  if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return normaliseCvText(result.text);
    } finally {
      await parser.destroy();
    }
  }

  if (
    fileName.endsWith(".docx") ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return normaliseCvText(result.value);
  }

  throw new Error("Please upload a PDF or DOCX CV.");
}

export function normaliseCvText(value: string): string {
  return value
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_CV_TEXT_LENGTH);
}

export function createEmptyParsedCv(): ParsedCV {
  return {
    full_name: "",
    email: "",
    phone: "",
    location: "",
    summary: "",
    education: [],
    experience: [],
    skills: [],
    certifications: [],
    languages: [],
    volunteer: [],
    projects: [],
    achievements: [],
    industry: "",
    seniority: "",
    notice_period: "",
  };
}

function section(text: string, names: string[]): string {
  const heading = names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const pattern = new RegExp(`(?:^|\\n)\\s*(?:${heading})\\s*[:\\-]?\\s*\\n([\\s\\S]*?)(?=\\n\\s*[A-Z][A-Z &/]{2,}\\s*[:\\-]?\\s*\\n|$)`, "i");
  return text.match(pattern)?.[1]?.trim() || "";
}

function cleanList(text: string, limit = 30): string[] {
  return text
    .split(/\n|•|·|\||,|;/)
    .map((item) => item.replace(/^[-–—*\s]+/, "").trim())
    .filter((item) => item.length >= 2 && item.length <= 100)
    .filter((item, index, arr) => arr.findIndex((x) => x.toLowerCase() === item.toLowerCase()) === index)
    .slice(0, limit);
}

export function heuristicParseCv(rawText: string): ParsedCV {
  const cv = createEmptyParsedCv();
  const lines = rawText.split("\n").map((line) => line.trim()).filter(Boolean);
  const email = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
  const phone = rawText.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.trim() || "";
  const firstCandidate = lines.find((line) =>
    line.length <= 60 &&
    !/@|\d{4}|curriculum|resume|linkedin|phone|email/i.test(line) &&
    /^[A-Za-zÀ-ÿ'’\- ]+$/.test(line)
  );

  cv.full_name = firstCandidate || "";
  cv.email = email;
  cv.phone = phone;

  const locationLine = lines.find((line) => /(?:london|manchester|birmingham|leeds|glasgow|edinburgh|bristol|liverpool|uk|united kingdom|england|scotland|wales|remote)/i.test(line) && line.length < 100);
  cv.location = locationLine || "";

  cv.summary = section(rawText, ["Profile", "Professional Summary", "Summary", "Personal Statement", "About Me"]).slice(0, 2000);
  const skillsSection = section(rawText, ["Skills", "Core Skills", "Key Skills", "Technical Skills", "Competencies"]);
  cv.skills = cleanList(skillsSection, 40);

  const languageSection = section(rawText, ["Languages"]);
  cv.languages = cleanList(languageSection, 20);

  const certificateSection = section(rawText, ["Certifications", "Certificates", "Professional Qualifications"]);
  cv.certifications = cleanList(certificateSection, 20);

  const educationSection = section(rawText, ["Education", "Academic Qualifications"]);
  cv.education = educationSection
    .split(/\n(?=[A-Z])/)
    .map((line) => line.trim())
    .filter((line) => line.length > 3)
    .slice(0, 12)
    .map((line) => ({ institution: "", degree: line, field: "", start_date: "", end_date: "", grade: "" }));

  const experienceSection = section(rawText, ["Experience", "Work Experience", "Employment History", "Professional Experience"]);
  const experienceBlocks = experienceSection
    .split(/\n\s*(?=(?:[A-Z][A-Za-z&'’\- ]{2,}|\d{4})[^\n]{0,110}(?:\d{4}|present|current))/i)
    .map((block) => block.trim())
    .filter(Boolean)
    .slice(0, 12);

  cv.experience = experienceBlocks.map((block) => {
    const blockLines = block.split("\n").map((item) => item.trim()).filter(Boolean);
    const heading = blockLines[0] || "";
    const dates = heading.match(/(?:\b\d{4}\b[^\n]{0,20}(?:\b\d{4}\b|present|current))/i)?.[0] || "";
    const [title = heading, company = ""] = heading.split(/\s+(?:at|\||–|—|-)\s+/i);
    const descriptionLines = blockLines.slice(1);
    return {
      company: company.trim(),
      title: title.replace(dates, "").trim(),
      location: "",
      start_date: "",
      end_date: /present|current/i.test(dates) ? "" : "",
      current: /present|current/i.test(dates),
      description: descriptionLines.join(" ").slice(0, 2000),
      achievements: descriptionLines.filter((line) => /^[-•*]/.test(line)).map((line) => line.replace(/^[-•*]\s*/, "")).slice(0, 8),
    };
  });

  const textLower = rawText.toLowerCase();
  cv.industry = /health|medical|pharma|dental|nhs/.test(textLower) ? "Healthcare" : "";
  cv.seniority = /director|head of|senior manager/i.test(textLower)
    ? "Senior"
    : /manager|lead|specialist/i.test(textLower)
      ? "Mid-level"
      : /graduate|intern|assistant|junior/i.test(textLower)
        ? "Entry-level"
        : "";

  return cv;
}

function score(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function issue(id: string, category: string, problem: string, severity: CVIssue["severity"], whyItMatters: string, suggestion: string): CVIssue {
  return { id, category, problem, severity, why_it_matters: whyItMatters, suggestion };
}

export function heuristicHealthCheck(rawText: string, parsed?: ParsedCV): CVHealthScore {
  const cv = parsed || heuristicParseCv(rawText);
  const wordCount = rawText.split(/\s+/).filter(Boolean).length;
  const hasEmail = Boolean(cv.email);
  const hasPhone = Boolean(cv.phone);
  const hasSummary = Boolean(cv.summary && cv.summary.length > 60);
  const hasSkills = cv.skills.length >= 5;
  const hasExperience = cv.experience.length >= 1 || /experience|employment|work history/i.test(rawText);
  const hasEducation = cv.education.length >= 1 || /education|university|degree|bachelor|master/i.test(rawText);
  const metricCount = (rawText.match(/(?:£|\$|€|\b\d+(?:\.\d+)?%|\b\d+[+,]?\s*(?:users|clients|projects|team members|attendees|sales|revenue))/gi) || []).length;
  const bulletCount = (rawText.match(/(?:^|\n)\s*(?:[-•*])/g) || []).length;
  const headings = (rawText.match(/(?:^|\n)\s*[A-Z][A-Z &/]{2,}\s*(?::|-)?\s*(?:\n|$)/g) || []).length;
  const issues: CVIssue[] = [];

  if (!hasSummary) issues.push(issue("summary", "Professional summary", "Your CV does not have a clear professional summary.", "high", "Recruiters need to understand your direction and strongest value quickly.", "Add a 3–4 line summary targeted to the roles you want."));
  if (!hasSkills) issues.push(issue("skills", "Keywords", "Your skills are not presented in a clear, searchable skills section.", "high", "Applicant tracking systems and recruiters use skills as a fast relevance signal.", "Add a focused list of 8–15 verified skills that match your target roles."));
  if (metricCount < 2) issues.push(issue("metrics", "Achievements", "Most experience statements describe responsibilities without measurable impact.", "high", "Specific outcomes make your contribution credible and easier to compare.", "Where true, add results such as growth percentages, audience size, budgets, time saved, or project scale."));
  if (!hasEmail || !hasPhone) issues.push(issue("contact", "Contact details", "Your contact details appear incomplete.", "medium", "Recruiters need a simple way to contact you.", "Include a professional email address and phone number near the top of the CV."));
  if (wordCount < 250) issues.push(issue("length-short", "Length", "Your CV may be too short to evidence your experience.", "medium", "A very short CV can leave employers without enough evidence to assess fit.", "Add concise, outcome-focused details to your recent and most relevant roles."));
  if (wordCount > 1800) issues.push(issue("length-long", "Length", "Your CV may be longer than most recruiters will scan closely.", "medium", "Important evidence can be lost when a CV is too dense.", "Prioritise recent, relevant experience and remove repetition."));
  if (headings < 3) issues.push(issue("structure", "Structure", "Your CV may not have clearly labelled sections.", "medium", "Clear headings make a CV easier for both people and ATS software to scan.", "Use headings such as Profile, Experience, Education, and Skills."));
  if (bulletCount < 4 && hasExperience) issues.push(issue("bullets", "Readability", "Your experience section may be hard to scan quickly.", "low", "Short bullets help recruiters understand your contribution quickly.", "Use concise bullets for responsibilities and achievements."));
  if (!hasEducation) issues.push(issue("education", "Education", "An education section was not clearly detected.", "low", "Qualifications can be important for graduate, professional, and regulated roles.", "Add your relevant education or state it is not applicable."));

  const breakdown = {
    ats_readability: score((headings >= 3 ? 90 : 58) + (hasEmail ? 5 : -8) + (hasSkills ? 5 : -5)),
    structure: score((headings >= 4 ? 88 : headings >= 3 ? 72 : 50) + (hasExperience ? 5 : -12)),
    summary: score(hasSummary ? 82 : 35),
    keywords: score(hasSkills ? Math.min(90, 50 + cv.skills.length * 3) : 35),
    achievements: score(Math.min(92, 38 + metricCount * 14 + bulletCount * 2)),
    quantified_results: score(Math.min(92, 25 + metricCount * 18)),
    role_clarity: score(cv.experience.length > 0 ? 75 : 48),
    experience_relevance: score(hasExperience ? 74 : 45),
    grammar: score(rawText.length > 180 ? 78 : 60),
    career_progression: score(cv.experience.length >= 2 ? 72 : 58),
    length_formatting: score(wordCount >= 350 && wordCount <= 1400 ? 84 : wordCount < 250 || wordCount > 1800 ? 52 : 70),
    targeting: score(hasSummary && hasSkills ? 72 : 48),
  };

  const values = Object.values(breakdown);
  const overall = score(values.reduce((total, value) => total + value, 0) / values.length);
  return { overall, breakdown, issues: issues.slice(0, 8) };
}

export function visibleCvFacts(parsed: ParsedCV): string {
  return JSON.stringify({
    full_name: parsed.full_name,
    summary: parsed.summary,
    experience: parsed.experience,
    education: parsed.education,
    skills: parsed.skills,
    certifications: parsed.certifications,
    languages: parsed.languages,
  });
}

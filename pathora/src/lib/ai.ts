import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import type { CVHealthScore, ParsedCV } from "@/types";
import { heuristicHealthCheck, heuristicParseCv, visibleCvFacts } from "@/lib/cv";

const cleanText = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const stringList = z.array(z.string()).catch([]);

const parsedCvSchema = z.object({
  full_name: z.string().catch(""),
  email: z.string().catch(""),
  phone: z.string().catch(""),
  location: z.string().catch(""),
  summary: z.string().catch(""),
  education: z.array(z.object({
    institution: z.string().catch(""), degree: z.string().catch(""), field: z.string().catch(""),
    start_date: z.string().catch(""), end_date: z.string().catch(""), grade: z.string().catch(""),
  })).catch([]),
  experience: z.array(z.object({
    company: z.string().catch(""), title: z.string().catch(""), location: z.string().catch(""),
    start_date: z.string().catch(""), end_date: z.string().catch(""), current: z.boolean().catch(false),
    description: z.string().catch(""), achievements: stringList,
  })).catch([]),
  skills: stringList,
  certifications: stringList,
  languages: stringList,
  volunteer: z.array(z.object({ organisation: z.string().catch(""), role: z.string().catch(""), start_date: z.string().catch(""), end_date: z.string().catch(""), description: z.string().catch("") })).catch([]),
  projects: z.array(z.object({ name: z.string().catch(""), description: z.string().catch(""), technologies: stringList, url: z.string().catch("") })).catch([]),
  achievements: stringList,
  industry: z.string().catch(""),
  seniority: z.string().catch(""),
  notice_period: z.string().catch(""),
}).transform((value) => value as ParsedCV);

const cvIssueSchema = z.object({
  id: z.string().catch("issue"), category: z.string().catch("CV review"), problem: z.string().catch(""),
  severity: z.enum(["high", "medium", "low"]).catch("medium"), why_it_matters: z.string().catch(""),
  suggestion: z.string().catch(""), rewrite: z.string().optional(),
});

const healthSchema = z.object({
  overall: z.number().min(0).max(100).catch(0),
  breakdown: z.object({
    ats_readability: z.number().catch(0), structure: z.number().catch(0), summary: z.number().catch(0), keywords: z.number().catch(0),
    achievements: z.number().catch(0), quantified_results: z.number().catch(0), role_clarity: z.number().catch(0), experience_relevance: z.number().catch(0),
    grammar: z.number().catch(0), career_progression: z.number().catch(0), length_formatting: z.number().catch(0), targeting: z.number().catch(0),
  }),
  issues: z.array(cvIssueSchema).catch([]),
}).transform((value) => value as CVHealthScore);

function extractJson(text: string) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = (fenced || text).trim();
  const first = candidate.indexOf("{");
  const last = candidate.lastIndexOf("}");
  if (first < 0 || last < 0 || last <= first) throw new Error("AI did not return a JSON object.");
  return JSON.parse(candidate.slice(first, last + 1));
}

function client() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  return apiKey ? new Anthropic({ apiKey }) : null;
}

async function requestJson(prompt: string) {
  const anthropic = client();
  if (!anthropic) return null;
  const response = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
    max_tokens: 4000,
    temperature: 0.1,
    messages: [{ role: "user", content: prompt }],
  });
  const text = response.content.find((part) => part.type === "text")?.text || "";
  return extractJson(text);
}

export async function parseCv(rawText: string, useAi: boolean): Promise<ParsedCV> {
  const fallback = heuristicParseCv(rawText);
  if (!useAi || !client()) return fallback;

  const prompt = `Extract facts from the CV below. Return JSON only. Do not infer or invent missing information. Use empty strings or empty arrays where the CV does not state something.\n\nCV:\n${rawText.slice(0, 45000)}\n\nReturn this shape:\n{ "full_name": "", "email": "", "phone": "", "location": "", "summary": "", "education": [], "experience": [], "skills": [], "certifications": [], "languages": [], "volunteer": [], "projects": [], "achievements": [], "industry": "", "seniority": "", "notice_period": "" }`;
  try {
    const data = await requestJson(prompt);
    return parsedCvSchema.parse(data);
  } catch {
    return fallback;
  }
}

export async function healthCheckCv(rawText: string, parsed: ParsedCV, useAi: boolean): Promise<CVHealthScore> {
  const fallback = heuristicHealthCheck(rawText, parsed);
  if (!useAi || !client()) return fallback;

  const prompt = `You are a careful CV reviewer. Review only the factual CV content below. Return JSON only. Do not claim a missing item exists. Do not invent a rewrite that adds achievements, qualifications, metrics, employers, dates or skills. Score fairly and explain actionable improvements.\n\nCV text:\n${rawText.slice(0, 45000)}\n\nParsed facts:\n${visibleCvFacts(parsed)}\n\nReturn the exact JSON structure for CVHealthScore with all breakdown keys and no prose.`;
  try {
    const data = await requestJson(prompt);
    return healthSchema.parse(data);
  } catch {
    return fallback;
  }
}

export async function tailorCv(parsed: ParsedCV, jobDescription: string) {
  const fallback = {
    tailored_cv: parsed,
    keywords_added: [] as string[],
    changes_made: ["No AI key is configured, so Pathora preserved your original CV facts."],
    missing_requirements: [] as string[],
  };
  if (!client()) return fallback;
  const prompt = `You tailor CVs conservatively. Based only on the CV facts below, tailor the CV for the job description. Never invent achievements, qualifications, responsibilities, dates, skills, software, employers or metrics. You may reorder, rephrase and prioritise truthful content. Return JSON only:\n{ "tailored_cv": ${JSON.stringify(parsed)}, "keywords_added": string[], "changes_made": string[], "missing_requirements": string[] }\n\nCV facts:\n${visibleCvFacts(parsed)}\n\nJob description:\n${jobDescription.slice(0, 16000)}`;
  try {
    const data = await requestJson(prompt);
    return {
      tailored_cv: parsedCvSchema.parse(data.tailored_cv),
      keywords_added: z.array(z.string()).catch([]).parse(data.keywords_added),
      changes_made: z.array(z.string()).catch([]).parse(data.changes_made),
      missing_requirements: z.array(z.string()).catch([]).parse(data.missing_requirements),
    };
  } catch {
    return fallback;
  }
}

export async function generateApplicationText({
  parsed,
  jobTitle,
  employer,
  jobDescription,
  tone = "professional",
  type = "full",
}: {
  parsed: ParsedCV; jobTitle: string; employer: string; jobDescription: string; tone?: string; type?: string;
}) {
  const fallback = conservativeLetter(parsed, jobTitle, employer, type);
  if (!client()) return fallback;
  const prompt = `Write a ${type} in a ${tone} tone for ${jobTitle} at ${employer}. Use only the CV facts below. Do not invent, embellish, assume or add metrics. If a required detail is not in the CV, do not mention it. Do not start “I am writing to express my interest.” Be specific, honest and concise. Return only the application text.\n\nCV facts:\n${visibleCvFacts(parsed)}\n\nJob description:\n${jobDescription.slice(0, 16000)}`;
  try {
    const anthropic = client()!;
    const response = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
      max_tokens: type === "linkedin_message" ? 350 : 1500,
      temperature: 0.3,
      messages: [{ role: "user", content: prompt }],
    });
    return cleanText(response.content.find((part) => part.type === "text")?.text) || fallback;
  } catch {
    return fallback;
  }
}

function conservativeLetter(parsed: ParsedCV, jobTitle: string, employer: string, type: string) {
  const name = parsed.full_name || "Applicant";
  const opening = parsed.summary || [parsed.experience[0]?.title, parsed.experience[0]?.company].filter(Boolean).join(" at ") || "my relevant professional experience";
  const skills = parsed.skills.slice(0, 5).join(", ");
  const experience = parsed.experience.slice(0, 2).map((item) => [item.title, item.company].filter(Boolean).join(" at ")).filter(Boolean).join(" and ");
  if (type === "linkedin_message") return `Hello, I am interested in the ${jobTitle} opportunity at ${employer}. My background includes ${opening}. I would value the chance to connect and learn more about the role.`.slice(0, 300);
  return `Dear Hiring Team,\n\nI am applying for the ${jobTitle} role at ${employer}. ${opening}${experience ? ` My experience includes ${experience}.` : ""}\n\n${skills ? `My CV highlights verified strengths in ${skills}. ` : ""}I am interested in the opportunity to bring the most relevant parts of my background to this role and would welcome the chance to discuss my application.\n\nYours sincerely,\n${name}`;
}

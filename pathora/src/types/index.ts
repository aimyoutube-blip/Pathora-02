export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  location?: string;
  avatar_url?: string;
  onboarding_complete: boolean;
  created_at: string;
}

export interface CVData {
  id: string;
  user_id: string;
  original_filename: string;
  file_url?: string;
  raw_text: string;
  parsed_data: ParsedCV;
  health_score?: CVHealthScore;
  created_at: string;
  updated_at: string;
}

export interface ParsedCV {
  full_name: string;
  email: string;
  phone?: string;
  location?: string;
  summary?: string;
  education: Education[];
  experience: Experience[];
  skills: string[];
  certifications: string[];
  languages: string[];
  volunteer?: VolunteerWork[];
  projects?: Project[];
  achievements?: string[];
  industry?: string;
  seniority?: string;
  notice_period?: string;
}

export interface Education {
  institution: string;
  degree: string;
  field?: string;
  start_date?: string;
  end_date?: string;
  grade?: string;
}

export interface Experience {
  company: string;
  title: string;
  location?: string;
  start_date: string;
  end_date?: string;
  current: boolean;
  description: string;
  achievements?: string[];
}

export interface VolunteerWork {
  organisation: string;
  role: string;
  start_date?: string;
  end_date?: string;
  description?: string;
}

export interface Project {
  name: string;
  description: string;
  technologies?: string[];
  url?: string;
}

export interface CVHealthScore {
  overall: number;
  breakdown: {
    ats_readability: number;
    structure: number;
    summary: number;
    keywords: number;
    achievements: number;
    quantified_results: number;
    role_clarity: number;
    experience_relevance: number;
    grammar: number;
    career_progression: number;
    length_formatting: number;
    targeting: number;
  };
  issues: CVIssue[];
}

export interface CVIssue {
  id: string;
  category: string;
  problem: string;
  severity: "high" | "medium" | "low";
  why_it_matters: string;
  suggestion: string;
  rewrite?: string;
}

export interface CareerPreferences {
  id: string;
  user_id: string;
  target_roles: string[];
  target_industries: string[];
  avoid_industries: string[];
  seniority_levels: string[];
  open_to_career_change: boolean;
  min_salary?: number;
  ideal_salary_min?: number;
  ideal_salary_max?: number;
  currency: string;
  preferred_locations: string[];
  max_commute_miles?: number;
  work_pattern: ("remote" | "hybrid" | "onsite" | "any")[];
  willing_to_relocate: boolean;
  employment_types: string[];
  notice_period?: string;
  excluded_roles: string[];
  right_to_work?: string;
  requires_sponsorship?: boolean;
  dbs_willing?: boolean;
  earliest_start?: string;
}

export interface Job {
  id: string;
  title: string;
  employer: string;
  employer_logo?: string;
  location: string;
  work_pattern: "remote" | "hybrid" | "onsite";
  salary_min?: number;
  salary_max?: number;
  salary_currency?: string;
  salary_display?: string;
  employment_type: string;
  posted_at: string;
  deadline?: string;
  source: string;
  source_url: string;
  description: string;
  requirements: string[];
  preferred: string[];
  benefits?: string[];
  industry: string;
  seniority: string;
  easy_apply: boolean;
  direct_apply: boolean;
}

export interface JobMatch extends Job {
  match_score: number;
  match_explanation: MatchExplanation;
}

export interface MatchExplanation {
  strong_reasons: string[];
  weak_areas: string[];
  missing_requirements: string[];
  transferable_strengths: string[];
  concerns: string[];
  score_breakdown: {
    eligibility: number;
    core_skills: number;
    experience: number;
    seniority: number;
    industry: number;
    location: number;
    salary: number;
    keywords: number;
  };
  keywords_matched: number;
  keywords_total: number;
}

export interface Application {
  id: string;
  user_id: string;
  job_id: string;
  job: Job;
  status: ApplicationStatus;
  cv_version_id?: string;
  cover_letter?: string;
  application_answers?: Record<string, string>;
  match_score: number;
  prepared_at?: string;
  applied_at?: string;
  follow_up_date?: string;
  interview_date?: string;
  notes?: string;
  source_confirmed: boolean;
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus =
  | "saved"
  | "preparing"
  | "ready"
  | "submitted"
  | "user_confirmed"
  | "viewed"
  | "interview_requested"
  | "interview_scheduled"
  | "rejected"
  | "offer"
  | "withdrawn"
  | "archived";

export interface CVVersion {
  id: string;
  user_id: string;
  base_cv_id: string;
  name: string;
  job_id?: string;
  parsed_data: ParsedCV;
  template: string;
  created_at: string;
}

export interface NotificationSettings {
  new_matches: boolean;
  deadline_reminders: boolean;
  weekly_report: boolean;
  interview_reminders: boolean;
  application_confirmations: boolean;
}

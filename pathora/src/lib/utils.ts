import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSalary(min?: number, max?: number, currency = "GBP"): string {
  if (!min && !max) return "Salary not specified";
  const formatter = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
  if (min && max) return `${formatter.format(min)} – ${formatter.format(max)}`;
  if (min) return `From ${formatter.format(min)}`;
  if (max) return `Up to ${formatter.format(max)}`;
  return "Salary not specified";
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDeadline(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "Deadline passed";
  if (diffDays === 0) return "Closes today";
  if (diffDays === 1) return "Closes tomorrow";
  if (diffDays <= 7) return `Closes in ${diffDays} days`;
  return `Closes ${date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
}

export function getMatchColor(score: number): string {
  if (score >= 80) return "text-deep-olive";
  if (score >= 65) return "text-bronze";
  return "text-charcoal/60";
}

export function getMatchBg(score: number): string {
  if (score >= 80) return "bg-olive/10 text-deep-olive";
  if (score >= 65) return "bg-bronze/10 text-bronze";
  return "bg-sand text-charcoal/60";
}

export function getScoreLabel(score: number): string {
  if (score >= 85) return "Excellent Match";
  if (score >= 75) return "Strong Match";
  if (score >= 65) return "Good Match";
  if (score >= 50) return "Partial Match";
  return "Stretch Role";
}

export function getWorkPatternLabel(pattern: string): string {
  const labels: Record<string, string> = {
    remote: "Remote",
    hybrid: "Hybrid",
    onsite: "On-site",
  };
  return labels[pattern] || pattern;
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trimEnd() + "…";
}

export function scoreColor(score: number): string {
  if (score >= 80) return "#66734A";
  if (score >= 60) return "#A77B4D";
  return "#9CA3AF";
}

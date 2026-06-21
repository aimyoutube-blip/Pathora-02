"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";

// Badge
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "muted" | "bronze";
}
export function Badge({ variant = "default", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-sans font-medium",
        {
          "bg-charcoal/8 text-charcoal": variant === "default",
          "bg-olive/12 text-deep-olive": variant === "success",
          "bg-bronze/12 text-bronze": variant === "warning",
          "bg-sand text-charcoal/60": variant === "muted",
          "bg-bronze/15 text-bronze border border-bronze/20": variant === "bronze",
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

// Progress bar
interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
}
export function Progress({ value, max = 100, className, barClassName, showLabel }: ProgressProps) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className={cn("relative", className)}>
      <div className="h-1.5 bg-sand rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-500", barClassName || "bg-olive")}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="absolute right-0 -top-5 text-xs font-sans text-charcoal/60">{Math.round(pct)}%</span>
      )}
    </div>
  );
}

// Score ring
export function ScoreRing({
  score,
  size = 80,
  strokeWidth = 6,
  className,
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "#66734A" : score >= 60 ? "#A77B4D" : "#D1CFC9";

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E9E1D5"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-serif text-espresso" style={{ fontSize: size * 0.22 }}>
          {score}
        </span>
        <span className="font-sans text-charcoal/50" style={{ fontSize: size * 0.1 }}>
          /100
        </span>
      </div>
    </div>
  );
}

// Input
export const Input = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full border border-sand rounded px-4 py-2.5 text-sm font-sans text-espresso bg-pearl",
      "placeholder-charcoal/30 focus:outline-none focus:border-olive focus:ring-1 focus:ring-olive",
      "transition-colors duration-150",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

// Select
export const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "w-full border border-sand rounded px-4 py-2.5 text-sm font-sans text-espresso bg-pearl",
      "focus:outline-none focus:border-olive focus:ring-1 focus:ring-olive",
      "transition-colors duration-150 appearance-none cursor-pointer",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

// Textarea
export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full border border-sand rounded px-4 py-2.5 text-sm font-sans text-espresso bg-pearl",
      "placeholder-charcoal/30 focus:outline-none focus:border-olive focus:ring-1 focus:ring-olive",
      "transition-colors duration-150 resize-none",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

// Skeleton
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse bg-sand/80 rounded", className)}
    />
  );
}

// Section header
export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div>
        {eyebrow && (
          <p className="text-xs font-sans font-semibold uppercase tracking-widest text-olive mb-1">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-2xl text-espresso leading-tight">{title}</h2>
        {description && (
          <p className="mt-1 text-sm font-sans text-charcoal/60">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

// Empty state
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="mb-4 text-charcoal/30">{icon}</div>}
      <h3 className="font-serif text-xl text-espresso mb-2">{title}</h3>
      {description && (
        <p className="text-sm font-sans text-charcoal/60 max-w-md mb-6">{description}</p>
      )}
      {action}
    </div>
  );
}

// Stat card
export function StatCard({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-sand rounded-lg p-5 shadow-warm">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-sans font-medium text-charcoal/50 uppercase tracking-wide">
          {label}
        </span>
        {icon && <span className="text-charcoal/30">{icon}</span>}
      </div>
      <div className="flex items-end gap-2">
        <span className="font-serif text-3xl text-espresso leading-none">{value}</span>
        {sub && <span className="text-sm font-sans text-charcoal/50 mb-0.5">{sub}</span>}
      </div>
    </div>
  );
}

import type { ButtonHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "solid" | "ghost" | "outline"
  tone?: "accent" | "neutral" | "danger"
  size?: "sm" | "md"
}

export function Button({ className, variant = "solid", tone = "neutral", size = "md", ...props }: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] disabled:pointer-events-none disabled:opacity-50"
  const s = size === "sm" ? "h-8 px-3 text-sm" : "h-10 px-4 text-sm"

  const tones: Record<NonNullable<Props["tone"]>, string> = {
    neutral: "text-[color:var(--fg)]",
    accent: "text-[color:var(--bg)]",
    danger: "text-[color:var(--bg)]",
  }

  const solid: Record<NonNullable<Props["tone"]>, string> = {
    neutral: "bg-[color:var(--panel)] hover:bg-[color:var(--panel-2)]",
    accent: "bg-[color:var(--accent)] hover:bg-[color:var(--accent-2)]",
    danger: "bg-[color:var(--danger)] hover:bg-[color:var(--danger-2)]",
  }

  const outline: Record<NonNullable<Props["tone"]>, string> = {
    neutral: "border border-[color:var(--line)] bg-transparent hover:bg-[color:var(--panel)]",
    accent: "border border-[color:var(--accent)] bg-transparent hover:bg-[color:var(--panel)]",
    danger: "border border-[color:var(--danger)] bg-transparent hover:bg-[color:var(--panel)]",
  }

  const ghost: Record<NonNullable<Props["tone"]>, string> = {
    neutral: "bg-transparent hover:bg-[color:var(--panel)]",
    accent: "bg-transparent hover:bg-[color:var(--panel)]",
    danger: "bg-transparent hover:bg-[color:var(--panel)]",
  }

  const v =
    variant === "solid" ? cn(tones[tone], solid[tone]) : variant === "outline" ? cn(tones[tone], outline[tone]) : cn(tones[tone], ghost[tone])

  return <button className={cn(base, s, v, className)} {...props} />
}


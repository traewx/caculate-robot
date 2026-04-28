import type { InputHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type Props = InputHTMLAttributes<HTMLInputElement>

export function Input({ className, ...props }: Props) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border border-[color:var(--line)] bg-[color:var(--panel)] px-3 text-sm text-[color:var(--fg)] placeholder:text-[color:var(--muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)]",
        className,
      )}
      {...props}
    />
  )
}


import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type Props = HTMLAttributes<HTMLSpanElement> & { color?: string }

export function Badge({ className, color, ...props }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-[color:var(--line)] bg-[color:var(--panel)] px-2 py-0.5 text-xs text-[color:var(--fg)]",
        className,
      )}
      style={color ? { borderColor: color, boxShadow: `0 0 0 1px ${color} inset` } : undefined}
      {...props}
    />
  )
}


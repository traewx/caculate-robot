import { CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"

export function DayRail({
  days,
  activeDayKey,
  onSelect,
}: {
  days: { dayKey: string; count: number }[]
  activeDayKey: string
  onSelect: (dayKey: string) => void
}) {
  return (
    <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-3">
      <div className="flex items-center gap-2">
        <CalendarDays className="size-4 text-[color:var(--muted)]" />
        <div className="text-sm font-semibold">日期</div>
      </div>
      <div className="mt-3 space-y-1">
        {days.map((d) => (
          <button
            key={d.dayKey}
            className={cn(
              "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-[color:var(--muted)] transition hover:bg-[color:var(--panel-2)] hover:text-[color:var(--fg)]",
              d.dayKey === activeDayKey && "bg-[color:var(--panel-2)] text-[color:var(--fg)]",
            )}
            onClick={() => onSelect(d.dayKey)}
            type="button"
          >
            <span className="font-medium">{d.dayKey}</span>
            <span className="text-xs opacity-80">{d.count}</span>
          </button>
        ))}
      </div>
    </div>
  )
}


import { useAppStore } from "@/store/appStore"
import { cn } from "@/lib/utils"

export function ToastHost() {
  const toasts = useAppStore((s) => s.toasts)
  const dismiss = useAppStore((s) => s.dismissToast)

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[360px] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto rounded-xl border border-[color:var(--line)] bg-[color:var(--panel)] p-3 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur",
            t.tone === "success" && "border-[color:var(--accent)]",
            t.tone === "danger" && "border-[color:var(--danger)]",
          )}
          role="status"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[color:var(--fg)]">{t.title}</div>
              {t.detail ? <div className="mt-0.5 text-xs text-[color:var(--muted)]">{t.detail}</div> : null}
            </div>
            <button
              className="rounded-md px-2 py-1 text-xs text-[color:var(--muted)] hover:bg-[color:var(--panel-2)] hover:text-[color:var(--fg)]"
              onClick={() => dismiss(t.id)}
            >
              关闭
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}


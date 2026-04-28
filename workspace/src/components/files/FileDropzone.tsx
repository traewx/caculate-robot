import { useMemo, useState } from "react"
import { Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"

export function FileDropzone({
  onImport,
  disabled,
}: {
  onImport: (files: File[]) => Promise<void> | void
  disabled?: boolean
}) {
  const [active, setActive] = useState(false)

  const hint = useMemo(() => {
    const base = "拖拽文件到这里，或点击导入"
    return disabled ? `${base}（初始化中…）` : base
  }, [disabled])

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-dashed border-[color:var(--line)] bg-[color:var(--panel)] p-4 transition",
        active && "border-[color:var(--accent)] bg-[color:var(--panel-2)]",
      )}
      onDragEnter={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (disabled) return
        setActive(true)
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.stopPropagation()
        if (disabled) return
        setActive(true)
      }}
      onDragLeave={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setActive(false)
      }}
      onDrop={async (e) => {
        e.preventDefault()
        e.stopPropagation()
        setActive(false)
        if (disabled) return
        const files = Array.from(e.dataTransfer.files ?? [])
        if (!files.length) return
        await onImport(files)
      }}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-[color:var(--panel-2)] text-[color:var(--fg)]">
            <Upload className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">导入到当前日期</div>
            <div className="mt-0.5 truncate text-xs text-[color:var(--muted)]">{hint}</div>
          </div>
        </div>
        <label className={cn(disabled && "pointer-events-none opacity-60")}>
          <input
            className="sr-only"
            type="file"
            multiple
            aria-label="导入文件"
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? [])
              e.target.value = ""
              if (!files.length) return
              await onImport(files)
            }}
          />
          <Button tone="accent" variant="solid" type="button">
            选择文件
          </Button>
        </label>
      </div>
    </div>
  )
}

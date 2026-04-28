import { useMemo, useState } from "react"
import type { Category } from "@/types/domain"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

export function BulkCategorizeDialog({
  open,
  categories,
  selectedCount,
  onClose,
  onApply,
}: {
  open: boolean
  categories: Category[]
  selectedCount: number
  onClose: () => void
  onApply: (categoryId: string | undefined) => Promise<void>
}) {
  const [value, setValue] = useState<string | "uncategorized">("uncategorized")
  const title = useMemo(() => `批量分类（${selectedCount} 个）`, [selectedCount])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="关闭" />
      <div className="absolute left-1/2 top-1/2 w-[520px] max-w-[92vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-[color:var(--line)] bg-[color:var(--bg)] shadow-2xl">
        <div className="border-b border-[color:var(--line)] bg-[color:var(--panel)] p-4">
          <div className="text-sm font-semibold">{title}</div>
          <div className="mt-1 text-xs text-[color:var(--muted)]">选择一个目标分类，应用到已选择的文件。</div>
        </div>

        <div className="max-h-[52vh] overflow-auto p-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              className={cn(
                "flex items-center gap-3 rounded-xl border border-[color:var(--line)] bg-[color:var(--panel)] px-3 py-3 text-left text-sm transition hover:bg-[color:var(--panel-2)]",
                value === "uncategorized" && "border-[color:var(--accent)]",
              )}
              onClick={() => setValue("uncategorized")}
              type="button"
            >
              <span className="inline-block size-2 rounded-full bg-[color:var(--muted)]" />
              未分类
            </button>

            {categories.map((c) => (
              <button
                key={c.id}
                className={cn(
                  "flex items-center gap-3 rounded-xl border border-[color:var(--line)] bg-[color:var(--panel)] px-3 py-3 text-left text-sm transition hover:bg-[color:var(--panel-2)]",
                  value === c.id && "border-[color:var(--accent)]",
                )}
                onClick={() => setValue(c.id)}
                type="button"
              >
                <span className="inline-block size-2 rounded-full" style={{ background: c.color }} />
                <span className="font-medium">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[color:var(--line)] bg-[color:var(--panel)] p-4">
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button
            variant="solid"
            tone="accent"
            onClick={async () => {
              await onApply(value === "uncategorized" ? undefined : value)
              onClose()
            }}
          >
            应用
          </Button>
        </div>
      </div>
    </div>
  )
}


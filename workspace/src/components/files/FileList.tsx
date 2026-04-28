import { useMemo } from "react"
import { FileText, Image as ImageIcon, Music, Video, File as FileIcon, Trash2, ArrowRightLeft } from "lucide-react"
import type { Category, FileRecord, Tag } from "@/types/domain"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { formatDateTime } from "@/utils/date"

function iconForMime(mime: string) {
  if (mime.startsWith("image/")) return ImageIcon
  if (mime.startsWith("audio/")) return Music
  if (mime.startsWith("video/")) return Video
  if (mime === "application/pdf" || mime.startsWith("text/")) return FileText
  return FileIcon
}

export function FileList({
  files,
  categories,
  tags,
  selectedIds,
  onToggleSelect,
  onOpen,
  onDeleteSelected,
  onMoveSelected,
}: {
  files: FileRecord[]
  categories: Category[]
  tags: Tag[]
  selectedIds: string[]
  onToggleSelect: (id: string) => void
  onOpen: (id: string) => void
  onDeleteSelected: () => void
  onMoveSelected: () => void
}) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags])

  return (
    <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)]">
      <div className="flex items-center justify-between gap-3 border-b border-[color:var(--line)] p-3">
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold">文件</div>
          <div className="text-xs text-[color:var(--muted)]">{files.length} 个</div>
          {selectedIds.length ? (
            <div className="ml-2 text-xs text-[color:var(--muted)]">已选 {selectedIds.length}</div>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onMoveSelected} disabled={!selectedIds.length}>
            <ArrowRightLeft className="size-4" />
            批量分类
          </Button>
          <Button variant="outline" size="sm" tone="danger" onClick={onDeleteSelected} disabled={!selectedIds.length}>
            <Trash2 className="size-4" />
            删除
          </Button>
        </div>
      </div>

      <div className="max-h-[calc(100vh-260px)] overflow-auto">
        {files.length ? (
          <ul className="divide-y divide-[color:var(--line)]">
            {files.map((f) => {
              const Icon = iconForMime(f.mime)
              const category = f.categoryId ? categoryMap.get(f.categoryId) : undefined
              const fileTags = f.tagIds.map((id) => tagMap.get(id)).filter(Boolean) as Tag[]
              const selected = selectedSet.has(f.id)

              return (
                <li
                  key={f.id}
                  className={cn(
                    "group flex items-stretch gap-3 p-3 transition hover:bg-[color:var(--panel-2)]",
                    selected && "bg-[color:var(--panel-2)]",
                  )}
                >
                  <button
                    className={cn(
                      "mt-1 grid size-5 place-items-center rounded border border-[color:var(--line)] bg-[color:var(--bg)] text-[color:var(--fg)]",
                      selected && "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--bg)]",
                    )}
                    onClick={() => onToggleSelect(f.id)}
                    aria-label="选择文件"
                    type="button"
                  >
                    <span className={cn("text-[10px]", selected ? "opacity-100" : "opacity-0")}>✓</span>
                  </button>

                  <button className="min-w-0 flex-1 text-left" onClick={() => onOpen(f.id)} type="button">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="grid size-8 place-items-center rounded-lg bg-[color:var(--bg)] text-[color:var(--fg)]">
                            <Icon className="size-4 opacity-90" />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">{f.name}</div>
                            <div className="mt-0.5 text-xs text-[color:var(--muted)]">{formatDateTime(f.importedAt)}</div>
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-xs text-[color:var(--muted)]">{(f.size / 1024).toFixed(1)} KB</div>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {category ? <Badge color={category.color}>{category.name}</Badge> : <Badge>未分类</Badge>}
                      {fileTags.slice(0, 3).map((t) => (
                        <Badge key={t.id} color={t.color}>
                          #{t.name}
                        </Badge>
                      ))}
                      {fileTags.length > 3 ? <Badge>+{fileTags.length - 3}</Badge> : null}
                      {f.note ? <Badge className="border-[color:var(--line)] text-[color:var(--muted)]">有备注</Badge> : null}
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="p-10 text-center">
            <div className="mx-auto max-w-sm text-sm text-[color:var(--muted)]">
              当前日期没有文件。把资料拖进上方导入区，或切换左侧日期查看历史。
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


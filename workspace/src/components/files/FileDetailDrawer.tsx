import { useEffect, useMemo, useState } from "react"
import { X, Download, Tag as TagIcon, FolderOpen } from "lucide-react"
import type { Category, FileRecord, Tag } from "@/types/domain"
import { getFileWithBlob } from "@/services/storage"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"

type Loaded = { record: FileRecord; blob: Blob }

function canTextPreview(mime: string) {
  return mime.startsWith("text/") || mime === "application/json" || mime === "application/xml" || mime === "application/javascript"
}

export function FileDetailDrawer({
  fileId,
  categories,
  tags,
  onClose,
  onUpdate,
}: {
  fileId: string
  categories: Category[]
  tags: Tag[]
  onClose: () => void
  onUpdate: (id: string, patch: Partial<FileRecord>) => Promise<void>
}) {
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [note, setNote] = useState("")
  const [textPreview, setTextPreview] = useState<string | null>(null)

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])
  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags])

  useEffect(() => {
    let alive = true
    setLoading(true)
    setLoaded(null)
    setTextPreview(null)
    void (async () => {
      const res = await getFileWithBlob(fileId)
      if (!alive) return
      setLoaded(res ? { record: res.record, blob: res.blob } : null)
      setNote(res?.record.note ?? "")
      setLoading(false)
      if (res && canTextPreview(res.record.mime) && res.blob.size <= 400_000) {
        const text = await res.blob.text()
        if (alive) setTextPreview(text)
      }
    })()
    return () => {
      alive = false
    }
  }, [fileId])

  const url = useMemo(() => {
    if (!loaded) return null
    return URL.createObjectURL(loaded.blob)
  }, [loaded])

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [url])

  const record = loaded?.record
  const category = record?.categoryId ? categoryMap.get(record.categoryId) : undefined
  const fileTags = (record?.tagIds ?? []).map((id) => tagMap.get(id)).filter(Boolean) as Tag[]

  return (
    <div className="fixed inset-0 z-40">
      <button className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="关闭" />
      <div className="absolute right-0 top-0 h-full w-[560px] max-w-[92vw] overflow-hidden border-l border-[color:var(--line)] bg-[color:var(--bg)] shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-[color:var(--line)] bg-[color:var(--panel)] p-4">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{record?.name ?? "文件"}</div>
              <div className="mt-0.5 text-xs text-[color:var(--muted)]">{record?.mime ?? ""}</div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!record || !url) return
                  const a = document.createElement("a")
                  a.href = url
                  a.download = record.name
                  a.click()
                }}
                disabled={!record || !url}
              >
                <Download className="size-4" />
                下载
              </Button>
              <button
                className="grid size-10 place-items-center rounded-xl border border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--muted)] transition hover:bg-[color:var(--panel-2)] hover:text-[color:var(--fg)]"
                onClick={onClose}
                aria-label="关闭"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="grid flex-1 grid-rows-[260px_1fr] gap-4 overflow-hidden p-4">
            <div className="overflow-hidden rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)]">
              {loading ? (
                <div className="h-full animate-pulse bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.05),transparent)]" />
              ) : !record || !url ? (
                <div className="grid h-full place-items-center text-sm text-[color:var(--muted)]">文件不存在或已删除</div>
              ) : record.mime.startsWith("image/") ? (
                <img src={url} alt={record.name} className="h-full w-full object-contain" />
              ) : record.mime === "application/pdf" ? (
                <iframe title="pdf" src={url} className="h-full w-full" />
              ) : textPreview != null ? (
                <pre className="h-full overflow-auto p-3 text-xs leading-relaxed text-[color:var(--fg)]">{textPreview}</pre>
              ) : (
                <div className="grid h-full place-items-center text-sm text-[color:var(--muted)]">暂无预览</div>
              )}
            </div>

            <div className="min-h-0 overflow-auto rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">元数据</div>
                {record ? (
                  <div className="text-xs text-[color:var(--muted)]">{(record.size / 1024).toFixed(1)} KB</div>
                ) : null}
              </div>

              <div className="mt-3 space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[color:var(--muted)]">
                    <FolderOpen className="size-3" />
                    分类
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      className={cn(
                        "rounded-full border border-[color:var(--line)] bg-[color:var(--bg)] px-3 py-1 text-xs transition hover:bg-[color:var(--panel-2)]",
                        !record?.categoryId && "border-[color:var(--accent)]",
                      )}
                      onClick={() => record && onUpdate(record.id, { categoryId: undefined })}
                      disabled={!record}
                      type="button"
                    >
                      未分类
                    </button>
                    {categories.map((c) => (
                      <button
                        key={c.id}
                        className={cn(
                          "rounded-full border border-[color:var(--line)] bg-[color:var(--bg)] px-3 py-1 text-xs transition hover:bg-[color:var(--panel-2)]",
                          record?.categoryId === c.id && "border-[color:var(--accent)]",
                        )}
                        onClick={() => record && onUpdate(record.id, { categoryId: c.id })}
                        disabled={!record}
                        type="button"
                      >
                        <span className="mr-2 inline-block size-2 rounded-full" style={{ background: c.color }} />
                        {c.name}
                      </button>
                    ))}
                  </div>
                  {category ? (
                    <div className="mt-2">
                      <Badge color={category.color}>当前：{category.name}</Badge>
                    </div>
                  ) : null}
                </div>

                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-[color:var(--muted)]">
                    <TagIcon className="size-3" />
                    标签
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {tags.length ? (
                      tags.map((t) => {
                        const active = record?.tagIds.includes(t.id) ?? false
                        return (
                          <button
                            key={t.id}
                            className={cn(
                              "rounded-full border border-[color:var(--line)] bg-[color:var(--bg)] px-3 py-1 text-xs transition hover:bg-[color:var(--panel-2)]",
                              active && "border-[color:var(--accent)]",
                            )}
                            onClick={() => {
                              if (!record) return
                              const next = active ? record.tagIds.filter((id) => id !== t.id) : [...record.tagIds, t.id]
                              void onUpdate(record.id, { tagIds: next })
                            }}
                            disabled={!record}
                            type="button"
                          >
                            <span className="mr-2 inline-block size-2 rounded-full" style={{ background: t.color }} />
                            #{t.name}
                          </button>
                        )
                      })
                    ) : (
                      <div className="text-xs text-[color:var(--muted)]">暂无标签，可在“分类与标签”里创建。</div>
                    )}
                  </div>
                  {fileTags.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {fileTags.map((t) => (
                        <Badge key={t.id} color={t.color}>
                          #{t.name}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div>
                  <div className="text-xs font-medium text-[color:var(--muted)]">备注</div>
                  <textarea
                    className="mt-2 h-28 w-full resize-none rounded-xl border border-[color:var(--line)] bg-[color:var(--bg)] p-3 text-sm outline-none focus:ring-2 focus:ring-[color:var(--accent)]"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="写点能帮助你未来找回它的线索…"
                    disabled={!record}
                  />
                  <div className="mt-2 flex justify-end">
                    <Button
                      variant="solid"
                      tone="accent"
                      size="sm"
                      onClick={() => record && onUpdate(record.id, { note })}
                      disabled={!record}
                      type="button"
                    >
                      保存备注
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


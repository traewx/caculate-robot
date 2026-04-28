import { useEffect, useMemo, useState } from "react"
import { Download, Upload, HardDrive, Shield } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { useAppStore } from "@/store/appStore"
import { exportAll } from "@/services/storage"
import { base64ToBlob, blobToBase64 } from "@/utils/blob"
import { withTx } from "@/utils/idb"

type ExportBlobRow = { id: string; base64: string; mime: string }

type ExportPackage = {
  version: 1
  exportedAt: string
  categories: unknown[]
  tags: unknown[]
  files: unknown[]
  blobs: ExportBlobRow[]
}

export default function Settings() {
  const ready = useAppStore((s) => s.ready)
  const init = useAppStore((s) => s.init)
  const refresh = useAppStore((s) => s.refresh)
  const toast = useAppStore((s) => s.toast)
  const categories = useAppStore((s) => s.categories)
  const tags = useAppStore((s) => s.tags)
  const files = useAppStore((s) => s.files)

  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!ready) void init()
  }, [ready, init])

  const stats = useMemo(() => {
    const totalFiles = files.length
    const totalBytes = files.reduce((acc, f) => acc + f.size, 0)
    return { totalFiles, totalBytes }
  }, [files])

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
        <div className="font-serif text-lg font-semibold tracking-tight">备份与设置</div>
        <div className="mt-1 text-xs text-[color:var(--muted)]">导入导出数据包，查看存储占用与隐私说明。</div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
          <div className="flex items-center gap-2">
            <HardDrive className="size-4 text-[color:var(--muted)]" />
            <div className="text-sm font-semibold">存储概览</div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[color:var(--line)] bg-[color:var(--bg)] p-3">
              <div className="text-xs text-[color:var(--muted)]">文件数（当前日期视图）</div>
              <div className="mt-2 text-xl font-semibold">{stats.totalFiles}</div>
            </div>
            <div className="rounded-xl border border-[color:var(--line)] bg-[color:var(--bg)] p-3">
              <div className="text-xs text-[color:var(--muted)]">容量（当前日期视图）</div>
              <div className="mt-2 text-xl font-semibold">{(stats.totalBytes / 1024 / 1024).toFixed(2)} MB</div>
            </div>
            <div className="rounded-xl border border-[color:var(--line)] bg-[color:var(--bg)] p-3">
              <div className="text-xs text-[color:var(--muted)]">分类数</div>
              <div className="mt-2 text-xl font-semibold">{categories.length}</div>
            </div>
            <div className="rounded-xl border border-[color:var(--line)] bg-[color:var(--bg)] p-3">
              <div className="text-xs text-[color:var(--muted)]">标签数</div>
              <div className="mt-2 text-xl font-semibold">{tags.length}</div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
          <div className="flex items-center gap-2">
            <Shield className="size-4 text-[color:var(--muted)]" />
            <div className="text-sm font-semibold">隐私说明</div>
          </div>
          <div className="mt-3 space-y-2 text-sm text-[color:var(--muted)]">
            <div>本应用默认仅使用浏览器本地存储（IndexedDB）。不会自动上传你的文件。</div>
            <div>清理浏览器数据、无痕模式、或更换浏览器/设备都会影响数据保留。</div>
            <div>建议定期导出备份包，并在需要时导入恢复。</div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">导出备份包</div>
              <div className="mt-1 text-xs text-[color:var(--muted)]">导出包含元数据与文件内容的 JSON 包（适合演示与小规模资料）。</div>
            </div>
            <Button
              tone="accent"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  const all = await exportAll()
                  const blobs: ExportBlobRow[] = []
                  for (const item of all.blobs) {
                    blobs.push({ id: item.record.id, mime: item.record.mime, base64: await blobToBase64(item.blob) })
                  }
                  const pkg: ExportPackage = {
                    version: 1,
                    exportedAt: new Date().toISOString(),
                    categories: all.categories,
                    tags: all.tags,
                    files: all.files,
                    blobs,
                  }
                  const json = JSON.stringify(pkg)
                  const out = new Blob([json], { type: "application/json" })
                  const url = URL.createObjectURL(out)
                  const a = document.createElement("a")
                  a.href = url
                  a.download = `archive-desk-backup-${pkg.exportedAt.slice(0, 10)}.json`
                  a.click()
                  URL.revokeObjectURL(url)
                  toast({ tone: "success", title: "导出完成" })
                } finally {
                  setBusy(false)
                }
              }}
            >
              <Download className="size-4" />
              导出
            </Button>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">导入备份包</div>
              <div className="mt-1 text-xs text-[color:var(--muted)]">导入将把备份包内容写入本地存储；相同 ID 会覆盖。</div>
            </div>

            <label className={busy ? "pointer-events-none opacity-60" : ""}>
              <input
                className="hidden"
                type="file"
                accept="application/json"
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ""
                  if (!f) return
                  setBusy(true)
                  try {
                    const text = await f.text()
                    const pkg = JSON.parse(text) as ExportPackage
                    if (pkg.version !== 1) throw new Error("不支持的备份包版本")
                    await withTx(["categories", "tags", "files", "fileBlobs"], "readwrite", async (tx) => {
                      const cStore = tx.objectStore("categories")
                      const tStore = tx.objectStore("tags")
                      const fStore = tx.objectStore("files")
                      const bStore = tx.objectStore("fileBlobs")
                      for (const c of pkg.categories) cStore.put(c as any)
                      for (const t of pkg.tags) tStore.put(t as any)
                      for (const fr of pkg.files) fStore.put(fr as any)
                      for (const br of pkg.blobs) {
                        const row = br as ExportBlobRow
                        bStore.put({ id: row.id, blob: base64ToBlob(row.base64, row.mime) })
                      }
                      return undefined
                    })
                    await refresh()
                    toast({ tone: "success", title: "导入完成" })
                  } catch (err) {
                    const msg = err instanceof Error ? err.message : "导入失败"
                    toast({ tone: "danger", title: "导入失败", detail: msg })
                  } finally {
                    setBusy(false)
                  }
                }}
              />
              <Button variant="outline" disabled={busy} type="button">
                <Upload className="size-4" />
                选择备份包
              </Button>
            </label>
          </div>
        </section>
      </div>
    </div>
  )
}


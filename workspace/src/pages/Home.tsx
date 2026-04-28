import { useEffect, useMemo, useState } from "react"
import { Sparkles } from "lucide-react"
import { useAppStore } from "@/store/appStore"
import { FileDropzone } from "@/components/files/FileDropzone"
import { FileList } from "@/components/files/FileList"
import { FileDetailDrawer } from "@/components/files/FileDetailDrawer"
import { DayRail } from "@/components/DayRail"
import { FilterBar } from "@/components/FilterBar"
import { BulkCategorizeDialog } from "@/components/BulkCategorizeDialog"

export default function Home() {
  const ready = useAppStore((s) => s.ready)
  const init = useAppStore((s) => s.init)
  const selectedDayKey = useAppStore((s) => s.selectedDayKey)
  const dayCounts = useAppStore((s) => s.dayCounts)
  const categories = useAppStore((s) => s.categories)
  const tags = useAppStore((s) => s.tags)
  const files = useAppStore((s) => s.files)
  const filters = useAppStore((s) => s.filters)
  const selectedIds = useAppStore((s) => s.selectedIds)
  const activeFileId = useAppStore((s) => s.activeFileId)
  const setSelectedDayKey = useAppStore((s) => s.setSelectedDayKey)
  const setFilters = useAppStore((s) => s.setFilters)
  const importFiles = useAppStore((s) => s.importFiles)
  const openFile = useAppStore((s) => s.openFile)
  const closeFile = useAppStore((s) => s.closeFile)
  const toggleSelected = useAppStore((s) => s.toggleSelected)
  const deleteSelected = useAppStore((s) => s.deleteSelected)
  const updateFileMeta = useAppStore((s) => s.updateFileMeta)
  const clearSelected = useAppStore((s) => s.clearSelected)

  const [bulkOpen, setBulkOpen] = useState(false)

  useEffect(() => {
    if (!ready) void init()
  }, [ready, init])

  const days = useMemo(() => {
    const list = dayCounts.length ? dayCounts : [{ dayKey: selectedDayKey, count: files.length }]
    const has = new Set(list.map((d) => d.dayKey))
    if (!has.has(selectedDayKey)) list.unshift({ dayKey: selectedDayKey, count: files.length })
    return list.slice(0, 30)
  }, [dayCounts, selectedDayKey, files.length])

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-[color:var(--panel-2)] text-[color:var(--fg)]">
              <Sparkles className="size-5" />
            </div>
            <div>
              <div className="font-serif text-lg font-semibold tracking-tight">工作台</div>
              <div className="mt-0.5 text-xs text-[color:var(--muted)]">当前日期：{selectedDayKey}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              className="h-10 rounded-md border border-[color:var(--line)] bg-[color:var(--panel)] px-4 text-sm text-[color:var(--fg)] transition hover:bg-[color:var(--panel-2)] disabled:opacity-60"
              onClick={async () => {
                const demo = new File([`示例文件：${new Date().toISOString()}\n`], `demo-${selectedDayKey}.txt`, {
                  type: "text/plain",
                })
                await importFiles([demo])
              }}
              disabled={!ready}
              type="button"
            >
              生成演示文件
            </button>
            <div className="text-xs text-[color:var(--muted)]">提示：点击文件可打开详情抽屉，编辑分类/标签/备注。</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[320px_1fr]">
        <div className="space-y-4">
          <DayRail days={days} activeDayKey={selectedDayKey} onSelect={setSelectedDayKey} />
        </div>

        <div className="space-y-4">
          <FileDropzone onImport={importFiles} disabled={!ready} />

          <FilterBar
            query={filters.query ?? ""}
            categoryId={filters.categoryId}
            tagId={filters.tagId}
            mimePrefix={filters.mimePrefix}
            categories={categories}
            tags={tags}
            onChange={(patch) => setFilters(patch)}
          />

          <FileList
            files={files}
            categories={categories}
            tags={tags}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelected}
            onOpen={openFile}
            onDeleteSelected={deleteSelected}
            onMoveSelected={() => setBulkOpen(true)}
          />
        </div>
      </div>

      <BulkCategorizeDialog
        open={bulkOpen}
        categories={categories}
        selectedCount={selectedIds.length}
        onClose={() => setBulkOpen(false)}
        onApply={async (categoryId) => {
          await Promise.all(selectedIds.map((id) => updateFileMeta(id, { categoryId })))
          clearSelected()
        }}
      />

      {activeFileId ? (
        <FileDetailDrawer
          fileId={activeFileId}
          categories={categories}
          tags={tags}
          onClose={closeFile}
          onUpdate={updateFileMeta}
        />
      ) : null}
    </div>
  )
}

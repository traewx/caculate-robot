import { create } from "zustand"
import type { Category, FileFilters, FileRecord, Tag } from "@/types/domain"
import { toDayKey } from "@/utils/date"
import { uuid } from "@/utils/uuid"
import {
  addFiles,
  deleteFiles,
  ensureSeedTaxonomy,
  listCategories,
  listDayCounts,
  listFiles,
  listTags,
  updateFileRecord,
} from "@/services/storage"

type Toast = { id: string; title: string; detail?: string; tone: "neutral" | "danger" | "success" }

type AppState = {
  ready: boolean
  selectedDayKey: string
  dayCounts: { dayKey: string; count: number }[]
  categories: Category[]
  tags: Tag[]
  files: FileRecord[]
  filters: Omit<FileFilters, "dayKey">
  selectedIds: string[]
  activeFileId: string | null
  toasts: Toast[]
  init: () => Promise<void>
  setSelectedDayKey: (dayKey: string) => void
  setFilters: (next: Partial<Omit<FileFilters, "dayKey">>) => void
  refresh: () => Promise<void>
  importFiles: (files: File[]) => Promise<void>
  openFile: (id: string) => void
  closeFile: () => void
  toggleSelected: (id: string) => void
  clearSelected: () => void
  setSelected: (ids: string[]) => void
  updateFileMeta: (id: string, patch: Partial<FileRecord>) => Promise<void>
  deleteSelected: () => Promise<void>
  toast: (t: Omit<Toast, "id">) => void
  dismissToast: (id: string) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  selectedDayKey: toDayKey(new Date()),
  dayCounts: [],
  categories: [],
  tags: [],
  files: [],
  filters: { query: "", categoryId: undefined, tagId: undefined, mimePrefix: undefined },
  selectedIds: [],
  activeFileId: null,
  toasts: [],
  init: async () => {
    await ensureSeedTaxonomy()
    const [categories, tags] = await Promise.all([listCategories(), listTags()])
    set({ categories, tags })
    await get().refresh()
    set({ ready: true })
  },
  setSelectedDayKey: (dayKey) => {
    set({ selectedDayKey: dayKey, selectedIds: [], activeFileId: null })
    void get().refresh()
  },
  setFilters: (next) => {
    set({ filters: { ...get().filters, ...next }, selectedIds: [], activeFileId: null })
    void get().refresh()
  },
  refresh: async () => {
    const { selectedDayKey, filters } = get()
    const [files, dayCounts, categories, tags] = await Promise.all([
      listFiles({ dayKey: selectedDayKey, ...filters }),
      listDayCounts(30),
      listCategories(),
      listTags(),
    ])
    set({ files, dayCounts, categories, tags })
  },
  importFiles: async (files) => {
    const dk = get().selectedDayKey
    await addFiles(files, dk)
    get().toast({ tone: "success", title: "已导入文件", detail: `${files.length} 个` })
    await get().refresh()
  },
  openFile: (id) => set({ activeFileId: id }),
  closeFile: () => set({ activeFileId: null }),
  toggleSelected: (id) => {
    const setIds = new Set(get().selectedIds)
    if (setIds.has(id)) setIds.delete(id)
    else setIds.add(id)
    set({ selectedIds: [...setIds] })
  },
  clearSelected: () => set({ selectedIds: [] }),
  setSelected: (ids) => set({ selectedIds: ids }),
  updateFileMeta: async (id, patch) => {
    await updateFileRecord(id, patch)
    await get().refresh()
  },
  deleteSelected: async () => {
    const ids = get().selectedIds
    if (!ids.length) return
    await deleteFiles(ids)
    set({ selectedIds: [], activeFileId: null })
    get().toast({ tone: "neutral", title: "已删除", detail: `${ids.length} 个文件` })
    await get().refresh()
  },
  toast: (t) => {
    const id = uuid()
    set({ toasts: [...get().toasts, { ...t, id }] })
    window.setTimeout(() => {
      get().dismissToast(id)
    }, 2600)
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))

import type { Category, FileFilters, FileRecord, FileWithBlob, Tag } from "@/types/domain"
import { toDayKey } from "@/utils/date"
import { getAllFromIndex, idbRequestToPromise, withTx } from "@/utils/idb"
import { uuid } from "@/utils/uuid"

function nowIso() {
  return new Date().toISOString()
}

function normalizeQuery(q?: string) {
  const trimmed = (q ?? "").trim()
  return trimmed.length ? trimmed.toLowerCase() : ""
}

export async function ensureSeedTaxonomy() {
  const existing = await listCategories()
  if (existing.length) return
  const base = nowIso()
  const categories: Category[] = [
    { id: uuid(), name: "工作", color: "#D1FA1E", sort: 10, createdAt: base, updatedAt: base },
    { id: uuid(), name: "财务", color: "#FF7A59", sort: 20, createdAt: base, updatedAt: base },
    { id: uuid(), name: "项目", color: "#6EE7FF", sort: 30, createdAt: base, updatedAt: base },
    { id: uuid(), name: "学习", color: "#B9A6FF", sort: 40, createdAt: base, updatedAt: base },
  ]
  await withTx(["categories"], "readwrite", async (tx) => {
    const store = tx.objectStore("categories")
    for (const c of categories) store.put(c)
    return undefined
  })
}

export async function addFiles(files: File[], dayKey?: string) {
  const importedAt = nowIso()
  const dk = dayKey ?? toDayKey(new Date())
  const records: FileRecord[] = files.map((f) => ({
    id: uuid(),
    name: f.name,
    mime: f.type || "application/octet-stream",
    size: f.size,
    importedAt,
    dayKey: dk,
    tagIds: [],
  }))

  await withTx(["files", "fileBlobs"], "readwrite", async (tx) => {
    const fileStore = tx.objectStore("files")
    const blobStore = tx.objectStore("fileBlobs")
    for (let i = 0; i < files.length; i++) {
      fileStore.put(records[i])
      blobStore.put({ id: records[i].id, blob: files[i] })
    }
    return undefined
  })

  return records
}

export async function listFiles(filters: FileFilters = {}) {
  const q = normalizeQuery(filters.query)
  return withTx(["files"], "readonly", async (tx) => {
    const store = tx.objectStore("files")
    let items: FileRecord[] = []

    if (filters.dayKey) {
      items = await getAllFromIndex<FileRecord>(store, "dayKey", IDBKeyRange.only(filters.dayKey))
    } else {
      items = (await idbRequestToPromise(store.getAll())) as FileRecord[]
    }

    if (filters.categoryId) {
      if (filters.categoryId === "uncategorized") items = items.filter((it) => !it.categoryId)
      else items = items.filter((it) => it.categoryId === filters.categoryId)
    }

    if (filters.tagId) items = items.filter((it) => it.tagIds.includes(filters.tagId!))
    if (filters.mimePrefix) items = items.filter((it) => it.mime.startsWith(filters.mimePrefix!))

    if (q) {
      items = items.filter((it) => {
        const hay = `${it.name} ${(it.note ?? "")}`.toLowerCase()
        return hay.includes(q)
      })
    }

    items.sort((a, b) => b.importedAt.localeCompare(a.importedAt))
    return items
  })
}

export async function getFileWithBlob(id: string): Promise<FileWithBlob | null> {
  return withTx(["files", "fileBlobs"], "readonly", async (tx) => {
    const recordReq = tx.objectStore("files").get(id)
    const blobReq = tx.objectStore("fileBlobs").get(id)
    const record = (await idbRequestToPromise(recordReq)) as FileRecord | undefined
    const blobRow = (await idbRequestToPromise(blobReq)) as { id: string; blob: Blob } | undefined
    if (!record || !blobRow?.blob) return null
    return { record, blob: blobRow.blob }
  })
}

export async function updateFileRecord(id: string, patch: Partial<FileRecord>) {
  await withTx(["files"], "readwrite", async (tx) => {
    const store = tx.objectStore("files")
    const existing = (await idbRequestToPromise(store.get(id))) as FileRecord | undefined
    if (!existing) return undefined
    store.put({ ...existing, ...patch, id: existing.id })
    return undefined
  })
}

export async function deleteFiles(ids: string[]) {
  await withTx(["files", "fileBlobs"], "readwrite", async (tx) => {
    const fileStore = tx.objectStore("files")
    const blobStore = tx.objectStore("fileBlobs")
    for (const id of ids) {
      fileStore.delete(id)
      blobStore.delete(id)
    }
    return undefined
  })
}

export async function listDayCounts(limit = 30) {
  const all = await listFiles()
  const map = new Map<string, number>()
  for (const it of all) map.set(it.dayKey, (map.get(it.dayKey) ?? 0) + 1)
  const days = [...map.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, limit)
  return days.map(([dayKey, count]) => ({ dayKey, count }))
}

export async function listCategories() {
  return withTx(["categories"], "readonly", async (tx) => {
    const store = tx.objectStore("categories")
    const rows = (await idbRequestToPromise(store.getAll())) as Category[]
    rows.sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))
    return rows
  })
}

export async function upsertCategory(input: Pick<Category, "id" | "name" | "color" | "icon" | "parentId" | "sort">) {
  const time = nowIso()
  await withTx(["categories"], "readwrite", async (tx) => {
    const store = tx.objectStore("categories")
    const existing = (await idbRequestToPromise(store.get(input.id))) as Category | undefined
    const next: Category = existing
      ? { ...existing, ...input, updatedAt: time }
      : { ...input, createdAt: time, updatedAt: time }
    store.put(next)
    return undefined
  })
}

export async function deleteCategory(id: string) {
  await withTx(["categories"], "readwrite", async (tx) => {
    tx.objectStore("categories").delete(id)
    return undefined
  })
  const files = await listFiles({ categoryId: id })
  await Promise.all(files.map((f) => updateFileRecord(f.id, { categoryId: undefined })))
}

export async function listTags() {
  return withTx(["tags"], "readonly", async (tx) => {
    const store = tx.objectStore("tags")
    const rows = (await idbRequestToPromise(store.getAll())) as Tag[]
    rows.sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))
    return rows
  })
}

export async function upsertTag(input: Pick<Tag, "id" | "name" | "color" | "sort">) {
  const time = nowIso()
  await withTx(["tags"], "readwrite", async (tx) => {
    const store = tx.objectStore("tags")
    const existing = (await idbRequestToPromise(store.get(input.id))) as Tag | undefined
    const next: Tag = existing ? { ...existing, ...input, updatedAt: time } : { ...input, createdAt: time, updatedAt: time }
    store.put(next)
    return undefined
  })
}

export async function deleteTag(id: string) {
  await withTx(["tags"], "readwrite", async (tx) => {
    tx.objectStore("tags").delete(id)
    return undefined
  })
  const all = await listFiles()
  const affected = all.filter((f) => f.tagIds.includes(id))
  await Promise.all(affected.map((f) => updateFileRecord(f.id, { tagIds: f.tagIds.filter((t) => t !== id) })))
}

export async function exportAll() {
  const files = await listFiles()
  const categories = await listCategories()
  const tags = await listTags()
  const withBlobs = await Promise.all(files.map((f) => getFileWithBlob(f.id)))
  const blobs = withBlobs.filter(Boolean) as FileWithBlob[]
  return { files, categories, tags, blobs }
}

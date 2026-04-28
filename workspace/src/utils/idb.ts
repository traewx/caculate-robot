type StoreName = "files" | "fileBlobs" | "categories" | "tags"

export type DbSchema = {
  files: {
    key: string
    value: unknown
    indexes: "dayKey" | "categoryId" | "importedAt"
  }
  fileBlobs: { key: string; value: unknown; indexes: never }
  categories: { key: string; value: unknown; indexes: "parentId" | "sort" }
  tags: { key: string; value: unknown; indexes: "sort" }
}

const DB_NAME = "archive-desk-db"
const DB_VERSION = 1

let dbPromise: Promise<IDBDatabase> | null = null

export function openDb() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains("files")) {
        const store = db.createObjectStore("files", { keyPath: "id" })
        store.createIndex("dayKey", "dayKey", { unique: false })
        store.createIndex("categoryId", "categoryId", { unique: false })
        store.createIndex("importedAt", "importedAt", { unique: false })
      }
      if (!db.objectStoreNames.contains("fileBlobs")) {
        db.createObjectStore("fileBlobs", { keyPath: "id" })
      }
      if (!db.objectStoreNames.contains("categories")) {
        const store = db.createObjectStore("categories", { keyPath: "id" })
        store.createIndex("parentId", "parentId", { unique: false })
        store.createIndex("sort", "sort", { unique: false })
      }
      if (!db.objectStoreNames.contains("tags")) {
        const store = db.createObjectStore("tags", { keyPath: "id" })
        store.createIndex("sort", "sort", { unique: false })
      }
    }
  })
  return dbPromise
}

export function idbRequestToPromise<T>(req: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function withTx<T>(stores: StoreName[], mode: IDBTransactionMode, run: (tx: IDBTransaction) => Promise<T>) {
  const db = await openDb()
  const tx = db.transaction(stores, mode)
  const out = await run(tx)
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
    tx.onerror = () => reject(tx.error)
  })
  return out
}

export async function getAllFromIndex<T>(store: IDBObjectStore, indexName: string, query?: IDBKeyRange | IDBValidKey) {
  const idx = store.index(indexName)
  const req = idx.getAll(query)
  return idbRequestToPromise(req) as Promise<T[]>
}


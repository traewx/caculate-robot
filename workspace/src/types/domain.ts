export type CategoryId = string
export type TagId = string

export type Category = {
  id: CategoryId
  name: string
  color: string
  icon?: string
  parentId?: CategoryId
  sort: number
  createdAt: string
  updatedAt: string
}

export type Tag = {
  id: TagId
  name: string
  color: string
  sort: number
  createdAt: string
  updatedAt: string
}

export type FileRecord = {
  id: string
  name: string
  mime: string
  size: number
  importedAt: string
  dayKey: string
  categoryId?: CategoryId
  tagIds: TagId[]
  note?: string
}

export type FileWithBlob = {
  record: FileRecord
  blob: Blob
}

export type FileFilters = {
  dayKey?: string
  query?: string
  categoryId?: CategoryId | "uncategorized"
  tagId?: TagId
  mimePrefix?: string
}


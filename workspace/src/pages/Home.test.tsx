import { render, screen } from "@testing-library/react"
import { vi } from "vitest"
import Home from "@/pages/Home"

vi.mock("@/services/storage", () => ({
  ensureSeedTaxonomy: vi.fn(async () => undefined),
  listCategories: vi.fn(async () => []),
  listTags: vi.fn(async () => []),
  listFiles: vi.fn(async () => []),
  listDayCounts: vi.fn(async () => []),
  addFiles: vi.fn(async () => []),
  updateFileRecord: vi.fn(async () => undefined),
  deleteFiles: vi.fn(async () => undefined),
  getFileWithBlob: vi.fn(async () => null),
  exportAll: vi.fn(async () => ({ files: [], categories: [], tags: [], blobs: [] })),
  upsertCategory: vi.fn(async () => undefined),
  upsertTag: vi.fn(async () => undefined),
  deleteCategory: vi.fn(async () => undefined),
  deleteTag: vi.fn(async () => undefined),
}))

describe("Home", () => {
  it("renders workbench header", async () => {
    render(<Home />)
    expect(await screen.findByText("工作台")).toBeInTheDocument()
    expect(screen.getByText(/当前日期：/)).toBeInTheDocument()
  })
})


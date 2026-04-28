import type { Category, Tag } from "@/types/domain"
import { Input } from "@/components/ui/Input"
import { cn } from "@/lib/utils"

export function FilterBar({
  query,
  categoryId,
  tagId,
  mimePrefix,
  categories,
  tags,
  onChange,
}: {
  query: string
  categoryId?: string | "uncategorized"
  tagId?: string
  mimePrefix?: string
  categories: Category[]
  tags: Tag[]
  onChange: (patch: { query?: string; categoryId?: string | "uncategorized"; tagId?: string; mimePrefix?: string }) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_180px_180px_160px]">
      <Input value={query} placeholder="搜索文件名 / 备注…" onChange={(e) => onChange({ query: e.target.value })} />

      <select
        className={cn(
          "h-10 w-full rounded-md border border-[color:var(--line)] bg-[color:var(--panel)] px-3 text-sm text-[color:var(--fg)] outline-none focus:ring-2 focus:ring-[color:var(--accent)]",
        )}
        value={categoryId ?? ""}
        onChange={(e) => {
          const v = e.target.value
          onChange({ categoryId: v === "" ? undefined : (v as any) })
        }}
      >
        <option value="">全部分类</option>
        <option value="uncategorized">未分类</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        className="h-10 w-full rounded-md border border-[color:var(--line)] bg-[color:var(--panel)] px-3 text-sm text-[color:var(--fg)] outline-none focus:ring-2 focus:ring-[color:var(--accent)]"
        value={tagId ?? ""}
        onChange={(e) => onChange({ tagId: e.target.value || undefined })}
      >
        <option value="">全部标签</option>
        {tags.map((t) => (
          <option key={t.id} value={t.id}>
            #{t.name}
          </option>
        ))}
      </select>

      <select
        className="h-10 w-full rounded-md border border-[color:var(--line)] bg-[color:var(--panel)] px-3 text-sm text-[color:var(--fg)] outline-none focus:ring-2 focus:ring-[color:var(--accent)]"
        value={mimePrefix ?? ""}
        onChange={(e) => onChange({ mimePrefix: e.target.value || undefined })}
      >
        <option value="">全部类型</option>
        <option value="image/">图片</option>
        <option value="application/pdf">PDF</option>
        <option value="text/">文本</option>
        <option value="audio/">音频</option>
        <option value="video/">视频</option>
      </select>
    </div>
  )
}


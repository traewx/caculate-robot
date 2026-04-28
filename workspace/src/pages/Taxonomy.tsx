import { useEffect, useMemo, useState } from "react"
import { Layers, Tag as TagIcon, Plus, Trash2, Save } from "lucide-react"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { useAppStore } from "@/store/appStore"
import { deleteCategory, deleteTag, upsertCategory, upsertTag } from "@/services/storage"
import { uuid } from "@/utils/uuid"

function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="color"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 w-10 cursor-pointer rounded-md border border-[color:var(--line)] bg-[color:var(--panel)] p-1"
    />
  )
}

export default function Taxonomy() {
  const ready = useAppStore((s) => s.ready)
  const init = useAppStore((s) => s.init)
  const categories = useAppStore((s) => s.categories)
  const tags = useAppStore((s) => s.tags)
  const refresh = useAppStore((s) => s.refresh)
  const toast = useAppStore((s) => s.toast)

  useEffect(() => {
    if (!ready) void init()
  }, [ready, init])

  const [categoryName, setCategoryName] = useState("")
  const [categoryColor, setCategoryColor] = useState("#D1FA1E")

  const [tagName, setTagName] = useState("")
  const [tagColor, setTagColor] = useState("#6EE7FF")

  const nextCategorySort = useMemo(() => (categories.at(-1)?.sort ?? 0) + 10, [categories])
  const nextTagSort = useMemo(() => (tags.at(-1)?.sort ?? 0) + 10, [tags])

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
        <div className="font-serif text-lg font-semibold tracking-tight">分类与标签</div>
        <div className="mt-1 text-xs text-[color:var(--muted)]">管理你的收纳体系：分类用于“放到哪”，标签用于“怎么找”。</div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)]">
          <div className="flex items-center justify-between gap-3 border-b border-[color:var(--line)] p-4">
            <div className="flex items-center gap-2">
              <Layers className="size-4 text-[color:var(--muted)]" />
              <div className="text-sm font-semibold">分类</div>
              <div className="text-xs text-[color:var(--muted)]">{categories.length} 个</div>
            </div>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
              <Input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="新分类名称" />
              <ColorInput value={categoryColor} onChange={setCategoryColor} />
              <Button
                tone="accent"
                onClick={async () => {
                  const name = categoryName.trim()
                  if (!name) return
                  await upsertCategory({
                    id: uuid(),
                    name,
                    color: categoryColor,
                    sort: nextCategorySort,
                  })
                  setCategoryName("")
                  await refresh()
                  toast({ tone: "success", title: "已创建分类", detail: name })
                }}
              >
                <Plus className="size-4" />
                新建
              </Button>
            </div>

            <div className="mt-4 space-y-2">
              {categories.map((c) => (
                <CategoryRow
                  key={c.id}
                  id={c.id}
                  initialName={c.name}
                  initialColor={c.color}
                  onSave={async (patch) => {
                    await upsertCategory({ id: c.id, name: patch.name, color: patch.color, sort: c.sort })
                    await refresh()
                    toast({ tone: "success", title: "已更新分类", detail: patch.name })
                  }}
                  onDelete={async () => {
                    await deleteCategory(c.id)
                    await refresh()
                    toast({ tone: "neutral", title: "已删除分类", detail: c.name })
                  }}
                />
              ))}
              {!categories.length ? <div className="text-sm text-[color:var(--muted)]">暂无分类。</div> : null}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)]">
          <div className="flex items-center justify-between gap-3 border-b border-[color:var(--line)] p-4">
            <div className="flex items-center gap-2">
              <TagIcon className="size-4 text-[color:var(--muted)]" />
              <div className="text-sm font-semibold">标签</div>
              <div className="text-xs text-[color:var(--muted)]">{tags.length} 个</div>
            </div>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2">
              <Input value={tagName} onChange={(e) => setTagName(e.target.value)} placeholder="新标签名称" />
              <ColorInput value={tagColor} onChange={setTagColor} />
              <Button
                tone="accent"
                onClick={async () => {
                  const name = tagName.trim()
                  if (!name) return
                  await upsertTag({ id: uuid(), name, color: tagColor, sort: nextTagSort })
                  setTagName("")
                  await refresh()
                  toast({ tone: "success", title: "已创建标签", detail: name })
                }}
              >
                <Plus className="size-4" />
                新建
              </Button>
            </div>

            <div className="mt-4 space-y-2">
              {tags.map((t) => (
                <TagRow
                  key={t.id}
                  id={t.id}
                  initialName={t.name}
                  initialColor={t.color}
                  onSave={async (patch) => {
                    await upsertTag({ id: t.id, name: patch.name, color: patch.color, sort: t.sort })
                    await refresh()
                    toast({ tone: "success", title: "已更新标签", detail: patch.name })
                  }}
                  onDelete={async () => {
                    await deleteTag(t.id)
                    await refresh()
                    toast({ tone: "neutral", title: "已删除标签", detail: t.name })
                  }}
                />
              ))}
              {!tags.length ? <div className="text-sm text-[color:var(--muted)]">暂无标签。</div> : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function CategoryRow({
  initialName,
  initialColor,
  onSave,
  onDelete,
}: {
  id: string
  initialName: string
  initialColor: string
  onSave: (patch: { name: string; color: string }) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const [name, setName] = useState(initialName)
  const [color, setColor] = useState(initialColor)
  const dirty = name.trim() !== initialName || color !== initialColor

  return (
    <div className="flex items-center gap-2 rounded-xl border border-[color:var(--line)] bg-[color:var(--bg)] p-2">
      <ColorInput value={color} onChange={setColor} />
      <Input className="h-10" value={name} onChange={(e) => setName(e.target.value)} />
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          const next = name.trim()
          if (!next) return
          await onSave({ name: next, color })
        }}
        disabled={!dirty || !name.trim()}
      >
        <Save className="size-4" />
        保存
      </Button>
      <Button variant="outline" size="sm" tone="danger" onClick={onDelete}>
        <Trash2 className="size-4" />
        删除
      </Button>
    </div>
  )
}

function TagRow({
  initialName,
  initialColor,
  onSave,
  onDelete,
}: {
  id: string
  initialName: string
  initialColor: string
  onSave: (patch: { name: string; color: string }) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const [name, setName] = useState(initialName)
  const [color, setColor] = useState(initialColor)
  const dirty = name.trim() !== initialName || color !== initialColor

  return (
    <div className="flex items-center gap-2 rounded-xl border border-[color:var(--line)] bg-[color:var(--bg)] p-2">
      <ColorInput value={color} onChange={setColor} />
      <Input className="h-10" value={name} onChange={(e) => setName(e.target.value)} />
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          const next = name.trim()
          if (!next) return
          await onSave({ name: next, color })
        }}
        disabled={!dirty || !name.trim()}
      >
        <Save className="size-4" />
        保存
      </Button>
      <Button variant="outline" size="sm" tone="danger" onClick={onDelete}>
        <Trash2 className="size-4" />
        删除
      </Button>
    </div>
  )
}

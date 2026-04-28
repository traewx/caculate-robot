import { NavLink, Outlet } from "react-router-dom"
import { Files, Tags, Settings, Moon, Sun } from "lucide-react"
import { useTheme } from "@/hooks/useTheme"
import { cn } from "@/lib/utils"

function SideLink({
  to,
  icon: Icon,
  label,
}: {
  to: string
  icon: React.ComponentType<{ className?: string }>
  label: string
}) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "group flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-sm text-[color:var(--muted)] transition hover:bg-[color:var(--panel)] hover:text-[color:var(--fg)]",
          isActive && "border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--fg)]",
        )
      }
    >
      <span className="grid size-9 place-items-center rounded-lg bg-[color:var(--panel)] text-[color:var(--fg)] group-hover:bg-[color:var(--panel-2)]">
        <Icon className="size-4" />
      </span>
      <span className="font-medium">{label}</span>
    </NavLink>
  )
}

export function AppShell() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-[color:var(--bg)] text-[color:var(--fg)]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[260px_1fr] gap-6 p-6">
        <aside className="relative">
          <div className="sticky top-6 space-y-4">
            <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-serif text-lg font-semibold tracking-tight">档案馆工作台</div>
                  <div className="mt-1 text-xs text-[color:var(--muted)]">日常文件 · 分类 · 可检索</div>
                </div>
                <button
                  className="grid size-10 place-items-center rounded-xl border border-[color:var(--line)] bg-[color:var(--panel)] text-[color:var(--muted)] transition hover:bg-[color:var(--panel-2)] hover:text-[color:var(--fg)]"
                  onClick={toggleTheme}
                  aria-label="切换主题"
                >
                  {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </button>
              </div>
            </div>

            <nav className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-2">
              <SideLink to="/" icon={Files} label="工作台" />
              <SideLink to="/taxonomy" icon={Tags} label="分类与标签" />
              <SideLink to="/settings" icon={Settings} label="备份与设置" />
            </nav>

            <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--panel)] p-4">
              <div className="text-xs text-[color:var(--muted)]">
                数据默认仅保存在本地浏览器。建议定期在“备份与设置”导出备份包。
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}


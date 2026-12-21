"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  Brain,
  CalendarDays,
  ChartColumn,
  Command,
  GraduationCap,
  House,
  LibraryBig,
  LogOut,
  Menu,
  NotebookPen,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useAuth } from "@/components/auth-provider";
import { ConnectionBadge } from "./connection-badge";
import { ThemeToggle } from "./theme-toggle";
import { CommandPalette } from "./command-palette";
import { Button } from "@/components/ui/button";

const nav = [
  { href: "/", label: "Home", icon: House, index: "00" },
  { href: "/library", label: "Library", icon: LibraryBig, index: "01" },
  { href: "/teacher", label: "AI Teacher", icon: Brain, index: "02" },
  { href: "/planner", label: "Planner", icon: CalendarDays, index: "03" },
  { href: "/practice", label: "Practice", icon: GraduationCap, index: "04" },
  { href: "/mistakes", label: "Mistakes", icon: BookOpen, index: "05" },
  { href: "/progress", label: "Progress", icon: ChartColumn, index: "06" },
  { href: "/space", label: "My Space", icon: NotebookPen, index: "07" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-bg text-text">
      <div className="flex min-h-screen">
        <aside className="group sticky top-0 hidden h-screen w-[5.25rem] shrink-0 border-r border-border bg-[color-mix(in_srgb,var(--bg-elevated)_70%,transparent)] px-3 py-5 transition-[width] duration-300 hover:w-64 md:block">
          <Link href="/" className="focus-ring mb-8 flex items-center gap-3 rounded-xl px-3 py-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg text-sm font-semibold">R</div>
            <span className="display-serif overflow-hidden whitespace-nowrap text-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100">Rowiee</span>
          </Link>
          <nav className="space-y-1" aria-label="Primary">
            {nav.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "focus-ring relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-[color-mix(in_srgb,var(--sage)_12%,transparent)] hover:text-text",
                    active && "bg-[color-mix(in_srgb,var(--sage)_14%,transparent)] text-text",
                  )}
                >
                  {active ? <span className="absolute left-0 top-2 h-8 w-px bg-ghost" aria-hidden="true" /> : null}
                  <Icon size={18} aria-hidden="true" />
                  <span className="overflow-hidden whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <span className="meta mr-2 text-[0.62rem] text-muted">{item.index}</span>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
          <div className="absolute bottom-5 left-3 right-3">
            {user ? (
              <button
                type="button"
                onClick={() => void logout().finally(() => router.push("/login"))}
                className="focus-ring flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-[color-mix(in_srgb,var(--sage)_12%,transparent)] hover:text-text"
              >
                <LogOut size={18} aria-hidden="true" />
                <span className="overflow-hidden whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">Sign out</span>
              </button>
            ) : (
              <Link href="/login" className="focus-ring flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted hover:text-text">
                <NotebookPen size={18} aria-hidden="true" />
                <span className="overflow-hidden whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100">Sign in</span>
              </Link>
            )}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-[color-mix(in_srgb,var(--bg)_84%,transparent)] px-4 py-3 backdrop-blur-xl md:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-border md:hidden"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="focus-ring hidden items-center gap-3 rounded-full border border-border px-4 py-2 text-sm text-muted transition hover:text-text md:inline-flex"
              >
                <Command size={15} aria-hidden="true" />
                <span>Command palette</span>
                <span className="meta ml-4 text-[0.6rem]">Ctrl K</span>
              </button>
            </div>
            <div className="flex items-center gap-3">
              <ConnectionBadge />
              <ThemeToggle />
              {user ? (
                <div className="hidden items-center gap-3 rounded-full border border-border px-3 py-1.5 md:flex">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--sage)_25%,transparent)] text-xs">
                    {(user.name || user.email)[0]?.toUpperCase()}
                  </div>
                  <span className="max-w-40 truncate text-sm text-muted">{user.name}</span>
                </div>
              ) : (
                <Link href="/login" className="hidden md:inline-flex">
                  <Button size="sm" variant="secondary">Sign in</Button>
                </Link>
              )}
            </div>
          </header>

          {mobileOpen ? (
            <div className="border-b border-border bg-bg-elevated px-4 py-3 md:hidden">
              <nav className="grid grid-cols-2 gap-2">
                {nav.map((item) => {
                  const Icon = item.icon;
                  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={cn("flex items-center gap-2 rounded-xl border border-border px-3 py-3 text-sm", active ? "text-text" : "text-muted")}>
                      <Icon size={16} aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ) : null}

          <main className="px-4 pb-28 pt-6 md:px-8 md:pb-8 md:pt-8">{children}</main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-[color-mix(in_srgb,var(--bg-elevated)_94%,transparent)] px-2 py-2 backdrop-blur-xl md:hidden" aria-label="Mobile">
        {nav.filter((item) => ["/", "/library", "/teacher", "/practice", "/space"].includes(item.href)).map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={cn("focus-ring flex flex-col items-center gap-1 rounded-lg py-2 text-[0.65rem]", active ? "text-text" : "text-muted")}>
              <Icon size={17} aria-hidden="true" />
              <span className="truncate">{item.label.replace("AI ", "")}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}

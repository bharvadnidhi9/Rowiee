"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, Brain, CalendarDays, ChartColumn, GraduationCap, House, LibraryBig, NotebookPen, Search, X } from "lucide-react";

const items = [
  { href: "/", label: "Home", icon: House },
  { href: "/library", label: "Library", icon: LibraryBig },
  { href: "/teacher", label: "AI Teacher", icon: Brain },
  { href: "/planner", label: "Planner", icon: CalendarDays },
  { href: "/practice", label: "Practice", icon: GraduationCap },
  { href: "/mistakes", label: "Mistakes", icon: BookOpen },
  { href: "/progress", label: "Progress", icon: ChartColumn },
  { href: "/space", label: "My Space", icon: NotebookPen },
];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.label.toLowerCase().includes(q));
  }, [query]);

  function go(href: string) {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[color-mix(in_srgb,var(--charcoal)_55%,transparent)] backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-[12vh] z-50 w-[min(680px,calc(100vw-2rem))] -translate-x-1/2 rounded-[1.25rem] border border-border bg-[color-mix(in_srgb,var(--bg-elevated)_94%,transparent)] p-3 shadow-soft">
          <div className="flex items-center justify-between px-3 py-2">
            <Dialog.Title className="meta text-muted">Command palette</Dialog.Title>
            <Dialog.Close className="focus-ring rounded-full p-2 text-muted hover:text-text" aria-label="Close">
              <X size={16} />
            </Dialog.Close>
          </div>
          <div className="flex items-center gap-3 border-b border-border px-3 py-3">
            <Search size={16} className="text-muted" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filtered[0]) {
                  e.preventDefault();
                  go(filtered[0].href);
                }
              }}
              placeholder="Go to a page..."
              className="w-full bg-transparent text-base outline-none placeholder:text-muted"
              aria-label="Search pages"
              autoFocus
            />
          </div>
          <div className="max-h-[50vh] overflow-auto p-2">
            {filtered.length === 0 ? <p className="px-3 py-6 text-sm text-muted">No matching page.</p> : null}
            {filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  className="focus-ring flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-muted hover:bg-[color-mix(in_srgb,var(--sage)_12%,transparent)] hover:text-text"
                  onClick={() => go(item.href)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}


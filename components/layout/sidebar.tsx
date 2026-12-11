"use client";
import Link from "next/link";
import {
  MessageSquare,
  Library,
  GitCompareArrows,
  FileText,
  NotebookPen,
  Settings,
  Plus,
} from "lucide-react";

const navigation = [
  { name: "Chat", icon: MessageSquare },
  { name: "My Papers", icon: Library },
  { name: "Compare Papers", icon: GitCompareArrows },
  { name: "Summaries", icon: FileText },
  { name: "Notes", icon: NotebookPen },
];

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar px-4 py-5 text-sidebar-foreground">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          R
        </div>
        <span className="text-lg font-semibold tracking-tight">
          ResearchHub
        </span>
      </div>

      <button className="mb-6 flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90">
        <Plus size={17} />
        New Chat
      </button>

      <div className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Workspace
      </div>

      <nav className="flex flex-col gap-1">
        {navigation.map((item) => {
          const Icon = item.icon;

          const href =
            item.name === "My Papers"
              ? "/papers"
              : item.name === "Chat"
                ? "/chat"
                : item.name === "Compare Papers"
                  ? "/compare"
                  : item.name === "Summaries"
                    ? "/summaries"
                    : "/notes";

          return (
            <Link
              key={item.name}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <Icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-sidebar-border pt-4">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent">
          <Settings size={18} />
          Settings
        </button>
      </div>
    </aside>
  );
}

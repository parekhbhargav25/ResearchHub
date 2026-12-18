"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { User } from "@supabase/supabase-js";
import {
  MessageSquare,
  UserRound,
  Library,
  GitCompareArrows,
  FileText,
  NotebookPen,
  Settings,
  Plus,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { name: "Chat", icon: MessageSquare },
  { name: "My Papers", icon: Library },
  { name: "Compare Papers", icon: GitCompareArrows },
  { name: "Summaries", icon: FileText },
  { name: "Notes", icon: NotebookPen },
];

export default function Sidebar() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/login");
    router.refresh();
  }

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
        <div className="mb-4 flex items-center gap-3 border-b border-sidebar-border px-2 pb-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent">
            <UserRound size={18} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {user?.user_metadata?.full_name || "ResearchHub User"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email || ""}
            </p>
          </div>
        </div>
        <button className="mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent">
          <Settings size={18} />
          Settings
        </button>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground disabled:opacity-50"
        >
          <LogOut size={18} />
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </aside>
  );
}

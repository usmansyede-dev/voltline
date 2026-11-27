"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHome } from "@/context/HomeContext";
import { Brand } from "./Brand";
import { NAV_ITEMS } from "./nav";

export function Sidebar() {
  const pathname = usePathname();
  const { unreadAlerts } = useHome();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[var(--sidebar-w)] flex-col border-r border-border bg-bg-elevated md:flex">
      <div className="flex h-14 items-center border-b border-border px-5">
        <Brand />
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 p-3" aria-label="Main">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(item.href + "/");
          const badge =
            item.badgeKey === "alerts" && unreadAlerts > 0 ? unreadAlerts : null;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                active
                  ? "bg-bg-muted text-text"
                  : "text-text-secondary hover:bg-bg-hover hover:text-text"
              }`}
            >
              <span
                className={`w-1 self-stretch rounded-full ${
                  active ? "bg-accent" : "bg-transparent"
                }`}
                aria-hidden
              />
              <span className="flex-1">{item.label}</span>
              {badge != null ? (
                <span className="font-mono text-[0.6875rem] tabular text-text-muted">
                  {badge > 9 ? "9+" : badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-5 py-4">
        <p className="text-[0.625rem] leading-relaxed text-text-muted">
          Simulated sensors · No backend
        </p>
      </div>
    </aside>
  );
}

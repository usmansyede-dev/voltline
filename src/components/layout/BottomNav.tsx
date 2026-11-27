"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHome } from "@/context/HomeContext";
import { NAV_ITEMS } from "./nav";

export function BottomNav() {
  const pathname = usePathname();
  const { unreadAlerts } = useHome();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg-elevated md:hidden"
      style={{ paddingBottom: "var(--safe-bottom)" }}
      aria-label="Main"
    >
      <ul className="grid h-[var(--nav-h)] grid-cols-6">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(item.href + "/");
          const badge =
            item.badgeKey === "alerts" && unreadAlerts > 0 ? unreadAlerts : null;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`relative flex h-full flex-col items-center justify-center gap-1 text-[0.625rem] font-medium transition-colors duration-150 ${
                  active ? "text-text" : "text-text-muted"
                }`}
              >
                <span
                  className={`h-0.5 w-4 rounded-full ${
                    active ? "bg-accent" : "bg-transparent"
                  }`}
                  aria-hidden
                />
                <span className="relative">
                  {item.label}
                  {badge != null ? (
                    <span className="absolute -top-1 -right-2 size-1 rounded-full bg-warning" />
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

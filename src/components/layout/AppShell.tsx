"use client";

import { HomeProvider } from "@/context/HomeContext";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <HomeProvider>
      <div className="min-h-dvh bg-bg text-text">
        <Sidebar />
        <div className="md:pl-[var(--sidebar-w)]">
          <main className="mx-auto w-full max-w-6xl px-4 pt-5 pb-[calc(var(--nav-h)+var(--safe-bottom)+1.25rem)] sm:px-6 sm:pt-7 md:pb-8 lg:px-8">
            {children}
          </main>
        </div>
        <BottomNav />
      </div>
    </HomeProvider>
  );
}

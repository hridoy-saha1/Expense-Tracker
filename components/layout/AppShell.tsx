"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Moon,
  ReceiptText,
  Settings,
  Sun,
  WalletCards,
  Target,
  Menu,
  X,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/transactions", label: "Transactions", icon: ReceiptText },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/budgets", label: "Budgets", icon: Target },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState("Account");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.ok ? r.json() : null).then((data) => {
      if (data?.user) setName(data.user.name);
    });
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-zinc-900 dark:bg-gray-950 dark:text-zinc-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-zinc-200 bg-white px-4 py-5 dark:border-gray-800 dark:bg-gray-900 md:flex md:flex-col">
        <div className="mb-8 flex items-center gap-3 px-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><WalletCards size={20} /></span>
          <span className="font-bold">Expense Tracker</span>
        </div>
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300" : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-gray-800"}`}>
                <Icon size={18} /> {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-zinc-200 pt-4 dark:border-gray-800">
          <button onClick={toggleTheme} className="mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-gray-800">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />} {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-950/30">
            <LogOut size={18} /> Logout
          </button>
          <div className="mt-3 rounded-lg bg-zinc-100 px-3 py-2.5 text-sm dark:bg-gray-800">
            <p className="truncate font-semibold">{name}</p>
          </div>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-900 md:left-64 md:px-8">
        <button className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
        <p className="text-sm font-semibold md:hidden">Expense Tracker</p>
        <button onClick={toggleTheme} className="ml-auto rounded-lg border border-zinc-200 p-2 text-zinc-600 dark:border-gray-700 dark:text-zinc-300" aria-label="Toggle theme">
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label="Close menu" />
          <aside className="relative h-full w-72 bg-white p-4 dark:bg-gray-900">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-bold">Expense Tracker</span>
              <button onClick={() => setOpen(false)}><X size={20} /></button>
            </div>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                return <Link key={link.href} onClick={() => setOpen(false)} href={link.href} className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${pathname === link.href ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50" : "text-zinc-600 dark:text-zinc-300"}`}><Icon size={18} />{link.label}</Link>;
              })}
            </nav>
            <button onClick={logout} className="mt-6 flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-600"><LogOut size={18} />Logout</button>
          </aside>
        </div>
      )}
      <main className="pt-16 md:ml-64">
        <div className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { CURRENCIES, type CurrencyCode } from "@/lib/currency";
import { useCurrencyPreference } from "@/components/providers/CurrencyProvider";
import { useTheme } from "@/components/providers/ThemeProvider";

type UserProfile = { name: string; email: string };

export default function SettingsPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [savingCurrency, setSavingCurrency] = useState(false);
  const { currency, saveCurrency } = useCurrencyPreference();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.ok ? response.json() : null)
      .then((data) => data?.user && setUser(data.user));
  }, []);

  async function changeCurrency(value: CurrencyCode) {
    setSavingCurrency(true);
    try {
      await saveCurrency(value as CurrencyCode);
      toast.success("Currency preference saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save currency preference");
    } finally {
      setSavingCurrency(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/login");
  }

  const selectedCurrency = CURRENCIES.find((item) => item.code === currency) ?? CURRENCIES[0];

  return (
    <>
      <div className="mb-6">
        <p className="text-sm text-zinc-500">Account preferences</p>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>
      <div className="grid max-w-3xl gap-6">
        {user && (
          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="font-bold">Profile</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><dt className="text-xs text-zinc-500">Name</dt><dd className="mt-1 font-medium">{user.name}</dd></div>
              <div><dt className="text-xs text-zinc-500">Email</dt><dd className="mt-1 font-medium">{user.email}</dd></div>
            </dl>
          </section>
        )}
        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-bold">Currency</h2>
          <p className="mt-1 text-sm text-zinc-500">Changes display formatting only. Your saved transaction amounts are not converted.</p>
          <label className="mt-4 block text-sm font-medium">
            Display currency
            <select
              value={currency}
              disabled={savingCurrency}
              onChange={(event) => {
                const selected = CURRENCIES.find((item) => item.code === event.target.value);
                if (selected) void changeCurrency(selected.code);
              }}
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm disabled:opacity-60 dark:border-gray-700 dark:bg-gray-950"
            >
              {CURRENCIES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.name} ({item.symbol} {item.code})
                </option>
              ))}
            </select>
          </label>
          <p className="mt-2 text-sm text-zinc-500">
            Selected: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{selectedCurrency.symbol} {selectedCurrency.code}</span>
          </p>
        </section>
        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-bold">Appearance</h2>
          <button onClick={toggleTheme} className="mt-4 flex w-full items-center justify-between rounded-lg border border-zinc-200 px-4 py-3 text-sm dark:border-gray-700">
            <span>Switch to {theme === "dark" ? "light" : "dark"} mode</span>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </section>
        <button onClick={logout} className="w-full rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/30">
          Sign out
        </button>
      </div>
    </>
  );
}

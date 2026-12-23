"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { WalletCards } from "lucide-react";
import { loginSchema, registerSchema } from "@/lib/validations";
import type { z } from "zod";

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === "register";
  const form = useForm<Record<string, string>>();

  async function onSubmit(values: Record<string, string>) {
    setSubmitting(true);
    try {
      const parsed = isRegister
        ? registerSchema.parse(values as unknown as RegisterValues)
        : loginSchema.parse(values as unknown as LoginValues);
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to continue");
      toast.success(isRegister ? "Account created" : "Welcome back");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Network error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f5fb] px-4 dark:bg-gray-950">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-7 shadow-xl shadow-indigo-950/5 dark:border-gray-800 dark:bg-gray-900 sm:p-9">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <WalletCards size={22} />
          </span>
          <div>
            <p className="font-bold text-zinc-950 dark:text-white">Expense Tracker</p>
            <p className="text-sm text-zinc-500">Personal finance workspace</p>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-zinc-950 dark:text-white">
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1 mb-6 text-sm text-zinc-500">
          {isRegister ? "Start tracking every rupee." : "Sign in to manage your finances."}
        </p>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {isRegister && (
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Full name
              <input className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" placeholder="Alex Morgan" {...form.register("name")} />
              {form.formState.errors.name && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.name.message}</span>}
            </label>
          )}
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Email
            <input type="email" className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" placeholder="you@example.com" {...form.register("email")} />
            {form.formState.errors.email && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.email.message}</span>}
          </label>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
            Password
            <input type="password" className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" placeholder="Minimum 8 characters" {...form.register("password")} />
            {form.formState.errors.password && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.password.message}</span>}
          </label>
          {isRegister && (
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-200">
              Confirm password
              <input type="password" className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" {...form.register("confirmPassword")} />
              {form.formState.errors.confirmPassword && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.confirmPassword.message}</span>}
            </label>
          )}
          <button disabled={submitting} className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60">
            {submitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-zinc-500">
          {isRegister ? "Already have an account?" : "New to Expense Tracker?"}{" "}
          <a className="font-semibold text-indigo-600" href={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create account"}
          </a>
        </p>
      </div>
    </main>
  );
}

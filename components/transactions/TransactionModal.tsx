"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { X } from "lucide-react";
import { transactionSchema } from "@/lib/validations";
import type { z } from "zod";
import { useCurrencyPreference } from "@/components/providers/CurrencyProvider";
import { CURRENCIES } from "@/lib/currency";

type Values = z.infer<typeof transactionSchema>;
export type TransactionItem = {
  id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
  note?: string;
};

const categories = {
  income: ["Salary", "Freelancing", "Business", "Investment", "Other Income"],
  expense: ["Food", "Shopping", "Transportation", "Bills", "Entertainment", "Healthcare", "Education", "Rent", "Travel", "Other Expense"],
};

export function TransactionModal({
  open,
  onClose,
  onSaved,
  transaction,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  transaction?: TransactionItem | null;
}) {
  const [submitting, setSubmitting] = useState(false);
  const { currency } = useCurrencyPreference();
  const currencySymbol = CURRENCIES.find((item) => item.code === currency)?.symbol ?? CURRENCIES[0].symbol;
  const form = useForm<z.input<typeof transactionSchema>, unknown, Values>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      title: "",
      amount: undefined,
      type: "expense",
      category: "Food",
      date: "",
      note: "",
    },
  });
  const type = useWatch({ control: form.control, name: "type" }) ?? "expense";

  useEffect(() => {
    if (!open) return;
    if (transaction) {
      form.reset({
        title: transaction.title,
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category,
        date: new Date(transaction.date).toISOString().slice(0, 10),
        note: transaction.note || "",
      });
    } else {
      form.reset({
        title: "",
        amount: undefined,
        type: "expense",
        category: "Food",
        date: new Date().toISOString().slice(0, 10),
        note: "",
      });
    }
  }, [open, transaction, form]);

  useEffect(() => {
    form.setValue("category", categories[type][0]);
  }, [type, form]);

  async function submit(values: Values) {
    setSubmitting(true);
    try {
      const response = await fetch(transaction ? `/api/transactions/${transaction.id}` : "/api/transactions", {
        method: transaction ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save transaction");
      toast.success(transaction ? "Transaction updated" : "Transaction added");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Network error");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-900">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">{transaction ? "Edit transaction" : "Add transaction"}</h2>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-zinc-100 dark:hover:bg-gray-800"><X size={18} /></button>
        </div>
        <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
          <label className="block text-sm font-medium">Title
            <input className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" {...form.register("title")} />
            {form.formState.errors.title && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.title.message}</span>}
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">Amount ({currency})
              <span className="mt-1.5 flex items-center rounded-lg border border-zinc-300 dark:border-gray-700">
                <span className="px-3 text-zinc-500">{currencySymbol}</span>
                <input type="number" step="0.01" className="w-full rounded-r-lg bg-transparent px-3 py-2.5 dark:bg-gray-950" {...form.register("amount")} />
              </span>
              {form.formState.errors.amount && <span className="mt-1 block text-xs text-red-600">{form.formState.errors.amount.message}</span>}
            </label>
            <label className="block text-sm font-medium">Date
              <input type="date" className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" {...form.register("date")} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">Type
              <select className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" {...form.register("type")}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>
            <label className="block text-sm font-medium">Category
              <select className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" {...form.register("category")}>
                {categories[type].map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium">Note
            <textarea maxLength={500} className="mt-1.5 min-h-20 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" {...form.register("note")} />
          </label>
          <button disabled={submitting} className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {submitting ? "Saving..." : transaction ? "Save changes" : "Add transaction"}
          </button>
        </form>
      </div>
    </div>
  );
}

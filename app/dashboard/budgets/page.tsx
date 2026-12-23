"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/currency";
import { useCurrencyPreference } from "@/components/providers/CurrencyProvider";

type Budget = { id: string; category: string; month: string; limit: number; spent: number; remaining: number; warning: boolean };
const categories = ["Food","Shopping","Transportation","Bills","Entertainment","Healthcare","Education","Rent","Travel","Other Expense"];

export default function BudgetsPage() {
  const { currency } = useCurrencyPreference();
  const [month, setMonth] = useState("");
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [category, setCategory] = useState(categories[0]);
  const [limit, setLimit] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMonth(new Date().toISOString().slice(0, 7));
  }, []);

  const load = useCallback(async () => {
    const response = await fetch(`/api/budgets?month=${month}`);
    if (response.ok) setBudgets((await response.json()).budgets);
  }, [month]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/budgets", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ category, month, limit }) });
    const data = await response.json();
    if (!response.ok) return toast.error(data.error || "Unable to save budget");
    toast.success("Budget saved");
    setLimit("");
    load();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this budget?")) return;
    const response = await fetch(`/api/budgets/${id}`, { method: "DELETE" });
    if (!response.ok) return toast.error("Unable to delete budget");
    toast.success("Budget deleted");
    load();
  }

  return (<><div className="mb-6"><p className="text-sm text-zinc-500">Monthly spending limits</p><h1 className="text-2xl font-bold">Category budgets</h1></div>
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"><h2 className="mb-4 font-bold">Set a budget</h2><form onSubmit={save} className="space-y-4"><label className="block text-sm font-medium">Month<input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950"/></label><label className="block text-sm font-medium">Category<select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950">{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="block text-sm font-medium">Limit ({currency})<input type="number" min="0.01" step="0.01" value={limit} onChange={(e) => setLimit(e.target.value)} className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2.5 dark:border-gray-700 dark:bg-gray-950" placeholder="10000"/></label><button className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Plus size={16}/>Save budget</button></form></section>
      <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:col-span-2"><h2 className="mb-4 font-bold">Budget progress</h2>{budgets.length ? <div className="space-y-4">{budgets.map((budget) => { const percent = Math.min(100, (budget.spent / budget.limit) * 100); return <div key={budget.id} className="rounded-lg border border-zinc-100 p-4 dark:border-gray-800"><div className="flex items-start justify-between"><div><p className="font-semibold">{budget.category}</p><p className="mt-1 text-xs text-zinc-500">{formatCurrency(budget.spent, currency)} used • {formatCurrency(budget.remaining, currency)} remaining</p><p className="mt-1 text-xs text-zinc-500">Limit: {formatCurrency(budget.limit, currency)}</p></div><button onClick={() => remove(budget.id)} className="p-1 text-zinc-400 hover:text-red-600"><Trash2 size={16}/></button></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-gray-800"><div className={`h-full rounded-full ${budget.warning ? "bg-red-500" : "bg-indigo-600"}`} style={{ width: `${percent}%` }}/></div>{budget.warning && <p className="mt-2 text-xs font-medium text-red-600">Budget limit reached</p>}</div>;})}</div> : <div className="py-16 text-center text-sm text-zinc-500">No budgets set for this month.</div>}</section>
    </div></>);
}

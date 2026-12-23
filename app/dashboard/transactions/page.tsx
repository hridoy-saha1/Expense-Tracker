"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Pencil, Plus, ReceiptText, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { TransactionModal, type TransactionItem } from "@/components/transactions/TransactionModal";
import { formatCurrency } from "@/lib/currency";
import { useCurrencyPreference } from "@/components/providers/CurrencyProvider";

type ResponseData = {
  transactions: TransactionItem[];
  pagination: { page: number; limit: number; total: number; pages: number };
};

const field = "rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-gray-700 dark:bg-gray-950";
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
const tints = [
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
];
const tint = (text: string) => tints[[...text].reduce((n, c) => n + c.charCodeAt(0), 0) % tints.length];
const formatDate = (value: TransactionItem["date"]) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function TransactionsPage() {
  const { currency } = useCurrencyPreference();
  const [data, setData] = useState<ResponseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState("");
  const [sort, setSort] = useState("date");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<TransactionItem | null>(null);
  const [deleting, setDeleting] = useState<TransactionItem | null>(null);
  const [busy, setBusy] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => setReload((n) => n + 1), []);

  // Wait for a pause in typing before searching
  useEffect(() => {
    const timer = setTimeout(() => { setQuery(search); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), sort, order });
    if (query) params.set("search", query);
    if (type) params.set("type", type);
    if (category) params.set("category", category);
    if (month) params.set("month", month);

    async function load() {
      setLoading(true);
      try {
        const response = await fetch(`/api/transactions?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Unable to load transactions");
        setData(await response.json());
      } catch (error) {
        if (controller.signal.aborted) return;
        toast.error(error instanceof Error ? error.message : "Network error");
      }
      if (!controller.signal.aborted) setLoading(false);
    }
    load();
    return () => controller.abort();
  }, [page, sort, order, query, type, category, month, reload]);

  // "/" focuses search, Escape closes the delete dialog
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setDeleting(null);
      const typing = (event.target as HTMLElement).closest("input, select, textarea");
      if (event.key === "/" && !typing && !modal && !deleting) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, deleting]);

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/transactions/${deleting.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      toast.success("Transaction deleted");
      setDeleting(null);
      if (data?.transactions.length === 1 && page > 1) setPage(page - 1);
      else refresh();
    } catch {
      toast.error("Unable to delete transaction");
    } finally {
      setBusy(false);
    }
  }

  function openModal(item: TransactionItem | null) {
    setEditing(item);
    setModal(true);
  }

  function filter(setter: (value: string) => void, value: string) {
    setter(value);
    setPage(1);
  }

  function toggleSort(key: string) {
    if (sort === key) setOrder(order === "desc" ? "asc" : "desc");
    else { setSort(key); setOrder("desc"); }
    setPage(1);
  }

  function clearFilters() {
    setSearch(""); setQuery(""); setType(""); setCategory(""); setMonth(""); setPage(1);
  }

  const items = data?.transactions ?? [];
  const total = (kind: string) => items.filter((i) => i.type === kind).reduce((sum, i) => sum + Number(i.amount), 0);
  const income = total("income");
  const expense = total("expense");
  const share = income + expense ? (income / (income + expense)) * 100 : 0;
  const filtered = Boolean(search || type || category || month);

  const money = (item: TransactionItem) => (
    <span className={`whitespace-nowrap font-semibold tabular-nums ${item.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
      {item.type === "income" ? "+" : "-"}{formatCurrency(item.amount, currency)}
    </span>
  );

  const avatar = (item: TransactionItem) => (
    <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold ${tint(item.category)}`}>
      {item.category.charAt(0).toUpperCase()}
    </span>
  );

  const chip = (item: TransactionItem) => (
    <button onClick={() => filter(setCategory, item.category)} title={`Show only ${item.category}`} className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:brightness-95 ${tint(item.category)} ${ring}`}>
      {item.category}
    </button>
  );

  const actions = (item: TransactionItem) => (
    <div className="flex justify-end gap-1">
      <button onClick={() => openModal(item)} aria-label={`Edit ${item.title}`} className={`rounded-lg p-2 text-zinc-500 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/40 ${ring}`}><Pencil size={16} /></button>
      <button onClick={() => setDeleting(item)} aria-label={`Delete ${item.title}`} className={`rounded-lg p-2 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 ${ring}`}><Trash2 size={16} /></button>
    </div>
  );

  const sortHeader = (key: string, label: string, right = false) => (
    <th aria-sort={sort === key ? (order === "asc" ? "ascending" : "descending") : "none"} className={`px-4 py-3 font-medium ${right ? "text-right" : ""}`}>
      <button onClick={() => toggleSort(key)} className={`inline-flex items-center gap-1 rounded hover:text-indigo-600 ${ring}`}>
        {label}
        {sort === key && (order === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
      </button>
    </th>
  );

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-sm text-zinc-500">Your income and expenses</p>
        </div>
        <button onClick={() => openModal(null)} className={`flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 active:scale-95 ${ring} focus-visible:ring-offset-2`}>
          <Plus size={16} /> <span className="hidden sm:inline">Add transaction</span><span className="sr-only sm:hidden">Add transaction</span>
        </button>
      </div>

      {/* Balance strip: totals for the rows currently shown */}
      <section aria-label="Totals for this page" className="mb-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-500">Net on this page</p>
            <p className="text-3xl font-bold tabular-nums">{income < expense ? "-" : ""}{formatCurrency(Math.abs(income - expense), currency)}</p>
          </div>
          <div className="flex gap-6 text-sm">
            <p><span className="block text-zinc-500">Income</span><span className="font-semibold text-emerald-600">{formatCurrency(income, currency)}</span></p>
            <p><span className="block text-zinc-500">Expenses</span><span className="font-semibold text-rose-600">{formatCurrency(expense, currency)}</span></p>
          </div>
        </div>
        <div aria-hidden className={`mt-4 flex h-2 overflow-hidden rounded-full ${income + expense ? "bg-rose-500" : "bg-zinc-200 dark:bg-gray-800"}`}>
          <div className="bg-emerald-500 transition-all duration-500 motion-reduce:transition-none" style={{ width: `${share}%` }} />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="space-y-3 border-b border-zinc-200 p-4 dark:border-gray-800">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div role="group" aria-label="Transaction type" className="flex rounded-lg bg-zinc-100 p-1 dark:bg-gray-800">
              {[["", "All"], ["income", "Income"], ["expense", "Expenses"]].map(([value, label]) => (
                <button key={label} onClick={() => filter(setType, value)} aria-pressed={type === value} className={`flex-1 rounded-md px-4 py-1.5 text-sm font-medium transition ${ring} ${type === value ? "bg-white text-zinc-900 shadow-sm dark:bg-gray-950 dark:text-white" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"}`}>{label}</button>
              ))}
            </div>
            <label className="relative flex-1">
              <span className="sr-only">Search by title</span>
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input ref={searchRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title (press /)" className={`${field} w-full pl-9 pr-9`} />
              {search && <button onClick={() => setSearch("")} aria-label="Clear search" className={`absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 ${ring}`}><X size={14} /></button>}
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <input aria-label="Category" value={category} onChange={(e) => filter(setCategory, e.target.value)} placeholder="Category" className={`${field} min-w-0`} />
            <input aria-label="Month" type="month" value={month} onChange={(e) => filter(setMonth, e.target.value)} className={`${field} min-w-0`} />
            <select aria-label="Sort" value={`${sort}-${order}`} onChange={(e) => { const [s, o] = e.target.value.split("-"); setSort(s); setOrder(o); setPage(1); }} className={`${field} md:hidden`}>
              <option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option>
              <option value="amount-desc">Highest amount</option><option value="amount-asc">Lowest amount</option>
            </select>
            {filtered && <button onClick={clearFilters} className={`rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 ${ring}`}>Clear filters</button>}
          </div>
        </div>

        {loading && !data ? (
          <div className="space-y-3 p-4">{[1, 2, 3, 4].map((n) => <div key={n} className="h-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-gray-800" />)}</div>
        ) : items.length ? (
          <div aria-busy={loading} className={`transition-opacity ${loading ? "pointer-events-none opacity-50" : ""}`}>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-50 text-zinc-500 dark:bg-gray-950/50">
                  <tr><th className="px-4 py-3 font-medium">Title</th><th className="px-4 py-3 font-medium">Category</th>{sortHeader("date", "Date")}{sortHeader("amount", "Amount", true)}<th className="px-4 py-3"><span className="sr-only">Actions</span></th></tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-gray-800">
                  {items.map((item) => (
                    <tr key={item.id} className="group transition-colors hover:bg-zinc-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3"><div className="flex items-center gap-3">{avatar(item)}<div><p className="font-medium">{item.title}</p>{item.note && <p title={item.note} className="max-w-xs truncate text-xs text-zinc-500">{item.note}</p>}</div></div></td>
                      <td className="px-4 py-3">{chip(item)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-500">{formatDate(item.date)}</td>
                      <td className="px-4 py-3 text-right">{money(item)}</td>
                      <td className="px-4 py-3 opacity-40 transition-opacity focus-within:opacity-100 group-hover:opacity-100">{actions(item)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-zinc-100 dark:divide-gray-800 md:hidden">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 p-4">
                  {avatar(item)}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2"><p className="truncate font-semibold">{item.title}</p>{money(item)}</div>
                    <p className="text-xs text-zinc-500">{formatDate(item.date)}</p>
                    {item.note && <p className="mt-1 text-sm text-zinc-500">{item.note}</p>}
                    <div className="mt-2 flex items-center justify-between">{chip(item)}{actions(item)}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-zinc-200 p-4 text-sm dark:border-gray-800">
              <span className="text-zinc-500">{data?.pagination.total} transactions</span>
              <div className="flex items-center gap-2">
                <button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)} className={`rounded-lg border border-zinc-300 p-2 disabled:opacity-40 dark:border-gray-700 ${ring}`}><ChevronLeft size={16} /></button>
                <span className="tabular-nums">{page} of {Math.max(1, data?.pagination.pages ?? 1)}</span>
                <button aria-label="Next page" disabled={page >= (data?.pagination.pages ?? 1)} onClick={() => setPage(page + 1)} className={`rounded-lg border border-zinc-300 p-2 disabled:opacity-40 dark:border-gray-700 ${ring}`}><ChevronRight size={16} /></button>
              </div>
            </div>
          </div>
        ) : (
          <div className="px-4 py-16 text-center">
            <ReceiptText className="mx-auto mb-3 text-zinc-400" size={32} />
            <p className="font-semibold">{filtered ? "Nothing matches these filters" : "No transactions yet"}</p>
            <p className="mt-1 text-sm text-zinc-500">{filtered ? "Clear the filters to see everything." : "Add your first income or expense."}</p>
            <button onClick={filtered ? clearFilters : () => openModal(null)} className={`mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white ${ring}`}>{filtered ? "Clear filters" : "Add transaction"}</button>
          </div>
        )}
      </section>

      {deleting && (
        <div onClick={() => !busy && setDeleting(null)} className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
            <AlertTriangle className="mb-3 text-rose-600" />
            <h2 id="delete-title" className="text-lg font-semibold">Delete this transaction?</h2>
            <p className="mt-1 text-sm text-zinc-500">“{deleting.title}” will be removed. This cannot be undone.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button autoFocus disabled={busy} onClick={() => setDeleting(null)} className={`rounded-lg border border-zinc-300 px-4 py-2 text-sm dark:border-gray-700 ${ring}`}>Cancel</button>
              <button disabled={busy} onClick={confirmDelete} className={`rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 ${ring}`}>{busy ? "Deleting…" : "Delete"}</button>
            </div>
          </div>
        </div>
      )}

      <TransactionModal open={modal} onClose={() => setModal(false)} onSaved={refresh} transaction={editing} />
    </>
  );
}
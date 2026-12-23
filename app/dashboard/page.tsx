"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Download, Eye, EyeOff, Plus, ReceiptText, Sparkles } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { TransactionModal, type TransactionItem } from "@/components/transactions/TransactionModal";
import { formatCurrency } from "@/lib/currency";
import { useCurrencyPreference } from "@/components/providers/CurrencyProvider";

type DashboardData = {
  summary: { income: number; expense: number; balance: number; transactions: number };
  recent: TransactionItem[];
  categoryData: { name: string; value: number }[];
  monthlyData: { month: string; income: number; expense: number }[];
};
type Analysis = { highestCategory: string; totalSpending: number; pattern: string; suggestions: string[]; source: string };

const colors = ["#6366f1", "#14b8a6", "#f59e0b", "#f43f5e", "#0ea5e9", "#a855f7", "#ec4899"];
const ring = "outline-none focus-visible:ring-2 focus-visible:ring-indigo-400";
const panel = "rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-gray-900";
const ghost = `flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium transition hover:border-zinc-400 disabled:opacity-50 dark:border-white/10 dark:bg-gray-900 ${ring}`;

// Counts from the previous value to the new one
function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let start = 0;
    const step = (time: number) => {
      start ||= time;
      const t = still ? 1 : Math.min(1, (time - start) / 700);
      setShown(value * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{format(shown)}</>;
}

export default function DashboardPage() {
  const { currency } = useCurrencyPreference();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState("");
  const [modal, setModal] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [view, setView] = useState<"area" | "bar" | "net">("area");
  const [active, setActive] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/dashboard${month ? `?month=${month}` : ""}`);
      if (!response.ok) throw new Error("Unable to load dashboard");
      setData(await response.json());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Network error");
    } finally {
      setLoading(false);
    }
  }, [month]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  function changeMonth(value: string) {
    setMonth(value);
    setAnalysis(null);
    setActive(null);
  }

  async function analyze() {
    setAnalyzing(true);
    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month: month || undefined }),
      });
      if (!response.ok) throw new Error("Unable to analyze spending");
      setAnalysis(await response.json());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Network error");
    } finally {
      setAnalyzing(false);
    }
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const response = await fetch(`/api/transactions?limit=1000${month ? `&month=${month}` : ""}`);
      if (!response.ok) throw new Error();
      const payload = await response.json();
      const rows = [["Title", `Amount (${currency})`, "Type", "Category", "Date", "Note"], ...payload.transactions.map((item: TransactionItem) => [item.title, formatCurrency(item.amount, currency), item.type, item.category, new Date(item.date).toISOString().slice(0, 10), item.note || ""])];
      const csv = rows.map((row: unknown[]) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "transactions.csv";
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success("CSV exported");
    } catch {
      toast.error("Unable to export transactions");
    } finally {
      setExporting(false);
    }
  }

  const money = (n: number) => (hidden ? "••••••" : formatCurrency(n, currency));
  const summary = data?.summary;
  const saved = summary && summary.income > 0 ? Math.round(((summary.income - summary.expense) / summary.income) * 100) : null;
  const categories = data?.categoryData ?? [];
  const spent = categories.reduce((sum, c) => sum + Number(c.value), 0);
  const focus = active === null ? null : categories[active];

  const monthly = (data?.monthlyData ?? []).map((m) => ({ ...m, net: Number(m.income) - Number(m.expense) }));

  const chartParts = (
    <>
      <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="var(--chart-grid)" />
      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "var(--chart-text)" }} />
      <YAxis hide={hidden} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "var(--chart-text)" }} />
      <Tooltip content={<ChartTip money={money} />} cursor={{ fill: "#a1a1aa22" }} />
    </>
  );

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-zinc-500">{month ? "Showing the selected month" : "Your financial overview"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="month" value={month} onChange={(e) => changeMonth(e.target.value)} aria-label="Filter dashboard month" className={ghost} />
          {month && <button onClick={() => changeMonth("")} className={ghost}>Clear month</button>}
          <button onClick={exportCsv} disabled={exporting} className={ghost}><Download size={16} /> {exporting ? "Exporting…" : "Export"}</button>
          <button onClick={() => setModal(true)} className={`flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500 active:scale-95 ${ring}`}><Plus size={16} /> Add transaction</button>
        </div>
      </div>

      {!data && loading ? (
        <div className="space-y-6">{["h-56", "h-80", "h-64"].map((h) => <div key={h} className={`${h} animate-pulse rounded-3xl bg-zinc-200 dark:bg-gray-800`} />)}</div>
      ) : data && summary ? (
        <div aria-busy={loading} className={`space-y-6 transition-opacity ${loading ? "opacity-50" : ""}`}>
          <section className="rounded-3xl bg-[#17153b] p-6 text-white sm:p-8">
            <div className="flex items-center gap-2 text-sm text-indigo-200">
              Current balance
              <button onClick={() => setHidden(!hidden)} aria-label={hidden ? "Show amounts" : "Hide amounts"} className={`rounded-full p-1.5 hover:bg-white/10 ${ring}`}>{hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
            <p className="mt-1 break-words text-4xl font-bold tabular-nums tracking-tight sm:text-6xl">{hidden ? money(0) : <CountUp value={Number(summary.balance)} format={money} />}</p>

            {saved !== null && (
              <div className="mt-6 max-w-md">
                <p className="mb-2 text-sm text-indigo-200">{saved >= 0 ? `You kept ${saved}% of your income` : `Expenses are ${Math.abs(saved)}% over your income`}</p>
                <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-white/15"><div className={`h-full rounded-full transition-all duration-700 motion-reduce:transition-none ${saved >= 0 ? "bg-emerald-400" : "bg-rose-400"}`} style={{ width: `${Math.min(100, Math.abs(saved))}%` }} /></div>
              </div>
            )}

            <div className="mt-8 grid gap-5 border-t border-white/10 pt-5 sm:grid-cols-3">
              {[
                { label: "Total income", icon: ArrowDownLeft, color: "text-emerald-300", value: money(summary.income) },
                { label: "Total expense", icon: ArrowUpRight, color: "text-rose-300", value: money(summary.expense) },
                { label: "Transactions", icon: ReceiptText, color: "text-sky-300", value: summary.transactions },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-3">
                  <span className={`grid size-10 place-items-center rounded-full bg-white/10 ${stat.color}`}><stat.icon size={18} /></span>
                  <p><span className="block text-xs text-indigo-200">{stat.label}</span><span className="text-lg font-semibold tabular-nums">{stat.value}</span></p>
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className={`${panel} lg:col-span-2`}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold">Income vs expense</h2>
                  <p className="flex gap-4 text-xs text-zinc-500">
                    {(view === "net" ? [["bg-indigo-500", "Saved"], ["bg-amber-500", "Overspent"]] : [["bg-emerald-500", "Income"], ["bg-rose-500", "Expense"]]).map(([dot, label]) => (
                      <span key={label} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${dot}`} />{label}</span>
                    ))}
                  </p>
                </div>
                <div role="group" aria-label="Chart type" className="flex rounded-full bg-zinc-100 p-1 dark:bg-gray-800">
                  {(["area", "bar", "net"] as const).map((v) => <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`rounded-full px-4 py-1 text-sm capitalize transition ${ring} ${view === v ? "bg-white font-medium shadow-sm dark:bg-gray-950" : "text-zinc-500"}`}>{v}</button>)}
                </div>
              </div>
              {data.monthlyData.length ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    {view === "area" ? (
                      <AreaChart data={monthly}>
                        <defs>
                          {[["incomeFill", "#10b981"], ["expenseFill", "#f43f5e"]].map(([id, color]) => (
                            <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.35} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient>
                          ))}
                        </defs>
                        {chartParts}
                        <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} fill="url(#incomeFill)" dot={{ r: 3 }} activeDot={{ r: 6, strokeWidth: 3, stroke: "#fff" }} />
                        <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={3} fill="url(#expenseFill)" dot={{ r: 3 }} activeDot={{ r: 6, strokeWidth: 3, stroke: "#fff" }} />
                      </AreaChart>
                    ) : view === "bar" ? (
                      <BarChart data={monthly} barGap={6}>{chartParts}<Bar dataKey="income" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={28} /><Bar dataKey="expense" fill="#f43f5e" radius={[8, 8, 0, 0]} maxBarSize={28} /></BarChart>
                    ) : (
                      <BarChart data={monthly}>
                        {chartParts}
                        <ReferenceLine y={0} stroke="#a1a1aa" />
                        <Bar dataKey="net" radius={6} maxBarSize={36}>{monthly.map((m) => <Cell key={m.month} fill={m.net >= 0 ? "#6366f1" : "#f59e0b"} />)}</Bar>
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              ) : <Empty />}
            </section>

            <section className={panel}>
              <h2 className="mb-3 font-bold">Expenses by category</h2>
              {categories.length ? (
                <>
                  <div className="relative h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={categories} dataKey="value" nameKey="name" innerRadius={70} outerRadius={95} paddingAngle={3} cornerRadius={6} stroke="none" onMouseEnter={(_, i) => setActive(i)} onMouseLeave={() => setActive(null)}>
                          {categories.map((c, i) => <Cell key={c.name} fill={colors[i % colors.length]} opacity={active === null || active === i ? 1 : 0.25} />)}
                        </Pie>
                        <Tooltip content={<ChartTip money={money} />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                      <p className="max-w-28 truncate text-xs text-zinc-500">{focus?.name ?? "Total spent"}</p>
                      <p className="text-lg font-bold tabular-nums">{money(focus ? Number(focus.value) : spent)}</p>
                    </div>
                  </div>
                  <ul className="mt-3 max-h-44 overflow-y-auto">
                    {categories.map((c, i) => (
                      <li key={c.name}>
                        <button onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} onClick={() => setActive(i)} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-gray-800 ${ring}`}>
                          <span className="size-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
                          <span className="flex-1 truncate text-left">{c.name}</span>
                          <span className="tabular-nums text-zinc-500">{spent ? Math.round((Number(c.value) / spent) * 100) : 0}%</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : <Empty />}
            </section>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className={`${panel} lg:col-span-2`}>
              <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Recent transactions</h2><a href="/dashboard/transactions" className={`rounded text-sm font-medium text-indigo-600 hover:underline ${ring}`}>View all</a></div>
              {data.recent.length ? (
                <ul>
                  {data.recent.map((item) => (
                    <li key={item.id} className="-mx-2 flex items-center gap-3 rounded-2xl px-2 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-gray-800/60">
                      <span className={`grid size-11 shrink-0 place-items-center rounded-full ${item.type === "income" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50" : "bg-rose-50 text-rose-600 dark:bg-rose-950/50"}`}>{item.type === "income" ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</span>
                      <div className="min-w-0 flex-1"><p className="truncate font-medium">{item.title}</p><p className="text-xs text-zinc-500">{item.category}, {new Date(item.date).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</p></div>
                      <p className={`font-semibold tabular-nums ${item.type === "income" ? "text-emerald-600" : "text-rose-600"}`}>{item.type === "income" ? "+" : "-"}{money(Number(item.amount))}</p>
                    </li>
                  ))}
                </ul>
              ) : <p className="py-10 text-center text-sm text-zinc-500">No transactions yet. Add your first one.</p>}
            </section>

            <section className="rounded-3xl border border-indigo-200 bg-indigo-50 p-6 dark:border-indigo-900 dark:bg-indigo-950/40">
              <Sparkles className="mb-3 text-indigo-600" />
              <h2 className="font-bold">Analyze my spending</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">See where your money goes and what to change.</p>
              <button onClick={analyze} disabled={analyzing} className={`mt-4 w-full rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60 ${ring}`}>{analyzing ? "Analyzing…" : analysis ? "Analyze again" : "Analyze now"}</button>
              <div aria-live="polite">
                {analyzing && <div className="mt-4 space-y-2">{["w-full", "w-5/6", "w-2/3"].map((w) => <div key={w} className={`h-3 animate-pulse rounded bg-indigo-200 dark:bg-indigo-900 ${w}`} />)}</div>}
                {analysis && !analyzing && (
                  <div className="mt-4 rounded-2xl bg-white p-4 text-sm dark:bg-gray-900">
                    <p className="text-xs text-zinc-500">Highest category</p>
                    <p className="font-semibold">{analysis.highestCategory}</p>
                    <p className="mt-2">Total spending: <strong>{money(analysis.totalSpending)}</strong></p>
                    <p className="mt-2 text-zinc-600 dark:text-zinc-400">{analysis.pattern}</p>
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-zinc-600 dark:text-zinc-400">{analysis.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
          Unable to load dashboard data. <button onClick={load} className="font-semibold underline">Try again</button>
        </div>
      )}
      <TransactionModal open={modal} onClose={() => setModal(false)} onSaved={load} />
    </>
  );
}

type TipProps = {
  active?: boolean;
  label?: string | number;
  payload?: readonly { name?: string | number; value?: unknown }[];
  money: (n: number) => string;
};

function ChartTip({ active, label, payload, money }: TipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-40 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:text-white">
      <p className="mb-1 text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
      {payload.map((row) => <p key={row.name} className="flex justify-between gap-6"><span className="capitalize">{row.name}</span><span className="font-semibold tabular-nums">{money(Number(row.value ?? 0))}</span></p>)}
    </div>
  );
}

function Empty() {
  return <div className="grid h-72 place-items-center rounded-2xl border border-dashed border-zinc-200 text-sm text-zinc-500 dark:border-gray-800">No data for this period</div>;
}
"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis, Pie, PieChart, Cell } from "recharts";
import { formatCurrency } from "@/lib/currency";
import { useCurrencyPreference } from "@/components/providers/CurrencyProvider";

type Data = { monthlyData: { month: string; income: number; expense: number }[]; categoryData: { name: string; value: number }[] };
const colors = ["#6366f1","#22c55e","#f59e0b","#ef4444","#0ea5e9","#a855f7","#ec4899"];

export default function AnalyticsPage() {
  const { currency } = useCurrencyPreference();
  const [data, setData] = useState<Data | null>(null);
  const [month, setMonth] = useState("");
  useEffect(() => {
    fetch(`/api/dashboard${month ? `?month=${month}` : ""}`).then((r) => r.json()).then(setData);
  }, [month]);
  return (
    <><div className="mb-6 flex items-end justify-between"><div><p className="text-sm text-zinc-500">Financial trends</p><h1 className="text-2xl font-bold">Analytics</h1></div><input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900" /></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"><h2 className="mb-4 font-bold">Monthly income and expenses</h2>{data?.monthlyData.length ? <div className="h-96"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.monthlyData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="month" tick={{fill:"var(--chart-text)"}}/><YAxis tick={{fill:"var(--chart-text)"}}/><Tooltip formatter={(value) => formatCurrency(Number(value ?? 0), currency)} contentStyle={{backgroundColor:"var(--chart-tooltip-bg)",borderColor:"var(--chart-tooltip-border)",color:"var(--chart-tooltip-text)"}} labelStyle={{color:"var(--chart-text)"}} itemStyle={{color:"var(--chart-tooltip-text)"}}/><Legend wrapperStyle={{color:"var(--chart-text)"}}/><Bar dataKey="income" fill="#22c55e" radius={[4,4,0,0]}/><Bar dataKey="expense" fill="#ef4444" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div> : <Empty />}</section>
        <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"><h2 className="mb-4 font-bold">Expense distribution</h2>{data?.categoryData.length ? <div className="h-96"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.categoryData} dataKey="value" nameKey="name" outerRadius={130}>{data.categoryData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]}/>)}</Pie><Tooltip formatter={(value) => formatCurrency(Number(value ?? 0), currency)} contentStyle={{backgroundColor:"var(--chart-tooltip-bg)",borderColor:"var(--chart-tooltip-border)",color:"var(--chart-tooltip-text)"}} labelStyle={{color:"var(--chart-text)"}} itemStyle={{color:"var(--chart-tooltip-text)"}}/><Legend wrapperStyle={{color:"var(--chart-text)"}}/></PieChart></ResponsiveContainer></div> : <Empty />}</section>
      </div></>
  );
}

function Empty() { return <div className="flex h-96 items-center justify-center rounded-lg border border-dashed border-zinc-200 text-sm text-zinc-500 dark:border-gray-800">No data for this period</div>; }

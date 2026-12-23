import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();

  const month = request.nextUrl.searchParams.get("month");
  const filter: Record<string, unknown> = { userId: session.userId };
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [year, mon] = month.split("-").map(Number);
    filter.date = { $gte: new Date(year, mon - 1, 1), $lt: new Date(year, mon, 1) };
  }

  const transactions = await Transaction.find(filter).sort({ date: -1 }).lean();
  let income = 0;
  let expense = 0;
  const categoryTotals = new Map<string, number>();
  const monthly = new Map<string, { income: number; expense: number }>();

  for (const item of transactions) {
    const amount = Number(item.amount);
    if (item.type === "income") income += amount;
    else {
      expense += amount;
      categoryTotals.set(item.category, (categoryTotals.get(item.category) || 0) + amount);
    }
    const date = new Date(item.date);
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const bucket = monthly.get(key) || { income: 0, expense: 0 };
    bucket[item.type === "income" ? "income" : "expense"] += amount;
    monthly.set(key, bucket);
  }

  const recent = transactions.slice(0, 5).map((item) => ({
    id: String(item._id),
    title: item.title,
    amount: item.amount,
    type: item.type,
    category: item.category,
    date: item.date,
    note: item.note,
  }));

  return NextResponse.json({
    summary: { income, expense, balance: income - expense, transactions: transactions.length },
    recent,
    categoryData: [...categoryTotals.entries()].map(([name, value]) => ({ name, value })),
    monthlyData: [...monthly.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, values]) => ({ month: monthKey, ...values })),
  });
}

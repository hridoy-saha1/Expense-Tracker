import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();

  const month = (await request.json().catch(() => ({})))?.month as string | undefined;
  const filter: Record<string, unknown> = { userId: session.userId, type: "expense" };
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [year, mon] = month.split("-").map(Number);
    filter.date = { $gte: new Date(year, mon - 1, 1), $lt: new Date(year, mon, 1) };
  }
  const expenses = await Transaction.find(filter).lean();
  const categoryTotals = new Map<string, number>();
  let total = 0;
  for (const item of expenses) {
    const amount = Number(item.amount);
    total += amount;
    categoryTotals.set(item.category, (categoryTotals.get(item.category) || 0) + amount);
  }

  const ranked = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);
  const [highestCategory, highestAmount] = ranked[0] || ["No expenses", 0];
  const fallback = {
    highestCategory,
    totalSpending: total,
    pattern: total === 0
      ? "No expense transactions are available for this period."
      : `${highestCategory} is the largest expense category, accounting for ${total ? Math.round((highestAmount / total) * 100) : 0}% of total spending.`,
    suggestions: total === 0
      ? ["Start recording expenses to get meaningful spending insights."]
      : [
          `Set a monthly limit for ${highestCategory} and review purchases before adding them.`,
          "Review your largest transactions weekly and cancel recurring costs you no longer need.",
        ],
  };

  if (!process.env.AI_API_KEY) {
    return NextResponse.json({ ...fallback, source: "deterministic" });
  }

  try {
    const prompt = `Analyze this expense summary only. Highest category: ${highestCategory}. Total spending: ${total}. Category totals: ${JSON.stringify(Object.fromEntries(ranked))}. Return JSON with highestCategory, totalSpending, pattern, and suggestions (array of 1-2 strings). The UI formats the actual total for the user's currency, so do not include monetary amounts or currency symbols inside pattern or suggestions; use categories and percentages instead.`;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: "You are a practical personal finance assistant." }, { role: "user", content: prompt }],
      }),
    });
    if (!response.ok) throw new Error("AI provider unavailable");
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    return NextResponse.json({ ...JSON.parse(content), source: "ai" });
  } catch {
    return NextResponse.json({ ...fallback, source: "deterministic" });
  }
}

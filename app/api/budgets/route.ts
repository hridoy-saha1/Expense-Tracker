import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Budget } from "@/models/Budget";
import { Transaction } from "@/models/Transaction";
import { budgetSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/api";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectDB();
    const month = request.nextUrl.searchParams.get("month");
    const budgets = await Budget.find({ userId: session.userId, ...(month ? { month } : {}) }).lean();
    if (!budgets.length) return NextResponse.json({ budgets: [] });

    const targetMonth = month || budgets[0].month;
    const [year, mon] = targetMonth.split("-").map(Number);
    const transactions = await Transaction.find({
      userId: session.userId,
      type: "expense",
      date: { $gte: new Date(year, mon - 1, 1), $lt: new Date(year, mon, 1) },
    }).lean();

    const used = new Map<string, number>();
    for (const item of transactions) used.set(item.category, (used.get(item.category) || 0) + Number(item.amount));
    return NextResponse.json({
      budgets: budgets.map((budget) => {
        const spent = used.get(budget.category) || 0;
        return {
          id: String(budget._id),
          category: budget.category,
          month: budget.month,
          limit: budget.limit,
          spent,
          remaining: Math.max(0, budget.limit - spent),
          warning: spent >= budget.limit,
        };
      }),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = budgetSchema.parse(await request.json());
    await connectDB();
    const budget = await Budget.findOneAndUpdate(
      { userId: session.userId, category: data.category, month: data.month },
      data,
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );
    return NextResponse.json({ budget: { id: String(budget._id), ...data } }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

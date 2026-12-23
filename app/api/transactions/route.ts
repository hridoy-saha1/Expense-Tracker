import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import { transactionSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/api";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectDB();
    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search")?.trim();
    const type = searchParams.get("type");
    const category = searchParams.get("category");
    const month = searchParams.get("month");
    const sortBy = searchParams.get("sort") === "amount" ? "amount" : "date";
    const sortOrder = searchParams.get("order") === "asc" ? 1 : -1;
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 10)));

    const filter: Record<string, unknown> = { userId: session.userId };
    if (search) filter.title = { $regex: search, $options: "i" };
    if (type === "income" || type === "expense") filter.type = type;
    if (category) filter.category = category;
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [year, mon] = month.split("-").map(Number);
      filter.date = { $gte: new Date(year, mon - 1, 1), $lt: new Date(year, mon, 1) };
    }

    const [items, total] = await Promise.all([
      Transaction.find(filter).sort({ [sortBy]: sortOrder }).skip((page - 1) * limit).limit(limit).lean(),
      Transaction.countDocuments(filter),
    ]);
    return NextResponse.json({
      transactions: items.map((item) => ({
        id: String(item._id),
        title: item.title,
        amount: item.amount,
        type: item.type,
        category: item.category,
        date: item.date,
        note: item.note,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = transactionSchema.parse(await request.json());
    await connectDB();
    const transaction = await Transaction.create({
      ...data,
      date: new Date(`${data.date}T12:00:00.000Z`),
      userId: session.userId,
    });
    return NextResponse.json({ transaction: { id: String(transaction._id), ...data } }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

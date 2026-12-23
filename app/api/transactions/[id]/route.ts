import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Transaction } from "@/models/Transaction";
import { transactionSchema } from "@/lib/validations";
import { errorResponse } from "@/lib/api";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectDB();
    const { id } = await params;
    const item = await Transaction.findOne({ _id: id, userId: session.userId }).lean();
    if (!item) return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    return NextResponse.json({
      transaction: { id: String(item._id), title: item.title, amount: item.amount, type: item.type, category: item.category, date: item.date, note: item.note },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = transactionSchema.parse(await request.json());
    await connectDB();
    const { id } = await params;
    const item = await Transaction.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { ...data, date: new Date(`${data.date}T12:00:00.000Z`) },
      { new: true, runValidators: true },
    );
    if (!item) return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    return NextResponse.json({ transaction: { id: String(item._id), title: item.title, amount: item.amount, type: item.type, category: item.category, date: item.date, note: item.note } });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await connectDB();
    const { id } = await params;
    const item = await Transaction.findOneAndDelete({ _id: id, userId: session.userId });
    if (!item) return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}

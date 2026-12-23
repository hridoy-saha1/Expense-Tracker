import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { currencyPreferenceSchema } from "@/lib/validations";
import { DEFAULT_CURRENCY } from "@/lib/currency";
import { errorResponse } from "@/lib/api";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      currency: user.currency || DEFAULT_CURRENCY,
    },
  });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { currency } = currencyPreferenceSchema.parse(await request.json());
    await connectDB();
    const user = await User.findByIdAndUpdate(
      session.userId,
      { $set: { currency } },
      { new: true, runValidators: true },
    ).lean();
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        currency: user.currency || DEFAULT_CURRENCY,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validations";
import { AUTH_COOKIE, createSession } from "@/lib/auth";
import { errorResponse } from "@/lib/api";
import { DEFAULT_CURRENCY } from "@/lib/currency";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);
    await connectDB();
    const existing = await User.findOne({ email: data.email });
    if (existing) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

    const password = await bcrypt.hash(data.password, 12);
    const user = await User.create({ name: data.name, email: data.email, password });
    const token = await createSession({ userId: String(user._id), name: user.name, email: user.email });
    const response = NextResponse.json({
      user: { id: String(user._id), name: user.name, email: user.email, currency: user.currency || DEFAULT_CURRENCY },
    });
    response.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      path: "/",
    });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}

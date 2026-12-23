import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function errorResponse(error: unknown, status = 500) {
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed", fields: error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  if (error instanceof Error) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: error.message }, { status });
  }
  return NextResponse.json({ error: "Unexpected server error" }, { status });
}

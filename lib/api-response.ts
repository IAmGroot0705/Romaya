import { NextResponse } from "next/server";

export function apiSuccess<T extends object>(data: T, init?: number) {
  return NextResponse.json({ success: true, ...data }, { status: init ?? 200 });
}

export function apiError(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status });
}

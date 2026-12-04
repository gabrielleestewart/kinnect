import "server-only";
import { NextResponse } from "next/server";
import { getUser } from "@/libs/auth";
import { NknError } from "@/libs/nkn";

export function apiError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export function nknErrorResponse(
  error: unknown,
  message: string,
  passthrough: number[] = [400, 429]
) {
  const status =
    error instanceof NknError && passthrough.includes(error.status)
      ? error.status
      : 502;

  return apiError(message, status);
}

export async function requireUser() {
  const user = await getUser();

  if (!user) {
    return { user: null, error: apiError("Sign in required", 401) };
  }

  return { user, error: null };
}

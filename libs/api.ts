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

  console.error(message, error instanceof Error ? error.message : error);

  return apiError(message, status);
}

export async function requireUser() {
  const user = await getUser();

  if (!user) {
    return { user: null, error: apiError("Not signed in", 401) };
  }

  return { user, error: null };
}

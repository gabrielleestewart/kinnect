import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { profiles } from "@/libs/db/schema";
import { apiError, requireUser } from "@/libs/api";
import { ensureProfile } from "@/libs/profiles";
import { profileUpdateBody } from "@/libs/schemas";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const profile = await ensureProfile(user);

  return NextResponse.json(profile);
}

export async function PUT(request: NextRequest) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = profileUpdateBody.safeParse(
    await request.json().catch(() => null)
  );

  if (!body.success || !Object.keys(body.data).length) {
    return apiError("Invalid profile information", 400);
  }

  if (
    body.data.avatar_url &&
    !body.data.avatar_url.startsWith(`${user.id}/`)
  ) {
    return apiError("Invalid avatar path", 400);
  }

  await ensureProfile(user);

  const [updated] = await db
    .update(profiles)
    .set(body.data)
    .where(eq(profiles.id, user.id))
    .returning();

  return NextResponse.json(updated);
}

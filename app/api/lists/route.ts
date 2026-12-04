import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { adoptionLists, adoptionListItems } from "@/libs/db/schema";
import { apiError, requireUser } from "@/libs/api";
import { ensureProfile } from "@/libs/profiles";
import { listCreateBody } from "@/libs/schemas";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const lists = await db
    .select({
      id: adoptionLists.id,
      title: adoptionLists.title,
      description: adoptionLists.description,
      is_shared: adoptionLists.is_shared,
      share_slug: adoptionLists.share_slug,
      itemCount: count(adoptionListItems.saved_pet_id),
    })
    .from(adoptionLists)
    .leftJoin(
      adoptionListItems,
      eq(adoptionLists.id, adoptionListItems.adoption_list_id)
    )
    .where(eq(adoptionLists.user_id, user.id))
    .groupBy(adoptionLists.id)
    .orderBy(desc(adoptionLists.created_at));

  return NextResponse.json({ lists });
}

export async function POST(request: NextRequest) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = listCreateBody.safeParse(
    await request.json().catch(() => null)
  );

  if (!body.success) {
    return apiError("Invalid list information", 400);
  }

  await ensureProfile(user);

  const [list] = await db
    .insert(adoptionLists)
    .values({
      user_id: user.id,
      title: body.data.title,
      description: body.data.description,
      share_slug: randomUUID().replaceAll("-", ""),
      is_shared: false,
    })
    .returning();

  return NextResponse.json(list, { status: 201 });
}

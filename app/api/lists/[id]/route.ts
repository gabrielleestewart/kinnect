import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { adoptionLists } from "@/libs/db/schema";
import { apiError, requireUser } from "@/libs/api";
import { getListPets, getOwnedList } from "@/libs/lists";
import { listId, listUpdateBody } from "@/libs/schemas";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: Context) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await context.params;

  if (!listId.safeParse(id).success) {
    return apiError("Invalid ID", 400);
  }

  const list = await getOwnedList(id, user.id);

  if (!list) {
    return apiError("List not found", 404);
  }

  return NextResponse.json({ list, pets: await getListPets(id) });
}

export async function PATCH(request: NextRequest, context: Context) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await context.params;

  if (!listId.safeParse(id).success) {
    return apiError("Invalid ID", 400);
  }

  const body = listUpdateBody.safeParse(
    await request.json().catch(() => null)
  );

  if (!body.success) {
    return apiError("Invalid update", 400);
  }

  const [list] = await db
    .update(adoptionLists)
    .set({ ...body.data, updated_at: new Date() })
    .where(
      and(eq(adoptionLists.id, id), eq(adoptionLists.user_id, user.id))
    )
    .returning();

  if (!list) {
    return apiError("List not found", 404);
  }

  return NextResponse.json(list);
}

export async function DELETE(request: Request, context: Context) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await context.params;

  if (!listId.safeParse(id).success) {
    return apiError("Invalid ID", 400);
  }

  const [deleted] = await db
    .delete(adoptionLists)
    .where(
      and(eq(adoptionLists.id, id), eq(adoptionLists.user_id, user.id))
    )
    .returning();

  if (!deleted) {
    return apiError("List not found", 404);
  }

  return new Response(null, { status: 204 });
}

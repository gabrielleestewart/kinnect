import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { adoptionListItems } from "@/libs/db/schema";
import { apiError, nknErrorResponse, requireUser } from "@/libs/api";
import { getOwnedList } from "@/libs/lists";
import { savePet } from "@/libs/saved-pets";
import { listId, listItemBody } from "@/libs/schemas";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id } = await context.params;

  if (!listId.safeParse(id).success) {
    return apiError("Invalid list ID", 400);
  }

  if (!(await getOwnedList(id, user.id))) {
    return apiError("List not found", 404);
  }

  const body = listItemBody.safeParse(
    await request.json().catch(() => null)
  );

  if (!body.success) {
    return apiError("Invalid dog information", 400);
  }

  try {
    const pet = await savePet(body.data.nkn_pet_id);

    const [item] = await db
      .insert(adoptionListItems)
      .values({
        adoption_list_id: id,
        saved_pet_id: pet.id,
        note: body.data.note,
      })
      .onConflictDoNothing()
      .returning();

    if (item) {
      return NextResponse.json(item, { status: 201 });
    }

    const [existing] = await db
      .select()
      .from(adoptionListItems)
      .where(
        and(
          eq(adoptionListItems.adoption_list_id, id),
          eq(adoptionListItems.saved_pet_id, pet.id)
        )
      );

    return NextResponse.json(existing);
  } catch (err) {
    return nknErrorResponse(err, "Unable to add dog", [404, 429]);
  }
}

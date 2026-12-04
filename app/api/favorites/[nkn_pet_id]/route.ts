import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { favorites, savedPets } from "@/libs/db/schema";
import { apiError, requireUser } from "@/libs/api";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ nkn_pet_id: string }> }
) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { nkn_pet_id } = await context.params;

  if (!/^\d+$/.test(nkn_pet_id)) {
    return apiError("Invalid pet ID", 400);
  }

  const [savedPet] = await db
    .select({ id: savedPets.id })
    .from(savedPets)
    .where(eq(savedPets.nkn_pet_id, Number(nkn_pet_id)));

  if (!savedPet) {
    return apiError("Favorite not found", 404);
  }

  const deleted = await db
    .delete(favorites)
    .where(
      and(
        eq(favorites.user_id, user.id),
        eq(favorites.saved_pet_id, savedPet.id)
      )
    )
    .returning();

  if (!deleted.length) {
    return apiError("Favorite not found", 404);
  }

  return NextResponse.json({ success: true });
}

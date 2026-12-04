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
  const id = Number(nkn_pet_id);

  if (!Number.isInteger(id) || id <= 0) {
    return apiError("Invalid pet ID", 400);
  }

  const [pet] = await db
    .select()
    .from(savedPets)
    .where(eq(savedPets.nkn_pet_id, id));

  if (pet) {
    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.user_id, user.id),
          eq(favorites.saved_pet_id, pet.id)
        )
      );
  }

  return new Response(null, { status: 204 });
}

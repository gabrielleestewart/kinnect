import { and, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { adoptionListItems, savedPets } from "@/libs/db/schema";
import { apiError, requireUser } from "@/libs/api";
import { getOwnedList } from "@/libs/lists";
import { listId } from "@/libs/schemas";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string; nkn_pet_id: string }> }
) {
  const { user, error } = await requireUser();
  if (error) return error;

  const { id, nkn_pet_id } = await context.params;
  const petId = Number(nkn_pet_id);

  if (
    !listId.safeParse(id).success ||
    !Number.isInteger(petId) ||
    petId <= 0
  ) {
    return apiError("Invalid ID", 400);
  }

  if (!(await getOwnedList(id, user.id))) {
    return apiError("List not found", 404);
  }

  const [pet] = await db
    .select()
    .from(savedPets)
    .where(eq(savedPets.nkn_pet_id, petId));

  if (pet) {
    await db
      .delete(adoptionListItems)
      .where(
        and(
          eq(adoptionListItems.adoption_list_id, id),
          eq(adoptionListItems.saved_pet_id, pet.id)
        )
      );
  }

  return new Response(null, { status: 204 });
}

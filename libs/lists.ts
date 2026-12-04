import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import {
  adoptionLists,
  adoptionListItems,
  savedPets,
} from "@/libs/db/schema";

export async function getOwnedList(id: string, userId: string) {
  const [list] = await db
    .select()
    .from(adoptionLists)
    .where(
      and(eq(adoptionLists.id, id), eq(adoptionLists.user_id, userId))
    );

  return list;
}

export async function getListPets(id: string) {
  const rows = await db
    .select({ pet: savedPets, note: adoptionListItems.note })
    .from(adoptionListItems)
    .innerJoin(
      savedPets,
      eq(adoptionListItems.saved_pet_id, savedPets.id)
    )
    .where(eq(adoptionListItems.adoption_list_id, id))
    .orderBy(asc(adoptionListItems.added_at));

  return rows.map(({ pet, note }) => ({ ...pet, note }));
}

import "server-only";
import { db } from "@/libs/db";
import { savedPets } from "@/libs/db/schema";
import type { Pet } from "@/libs/types";

export async function upsertSavedPet(pet: Pet) {
  const values = {
    nkn_pet_id: pet.id,
    name: pet.name,
    species: pet.species,
    breed: pet.breed ?? null,
    sex: pet.sex ?? null,
    size: pet.size ?? null,
    age: pet.age ?? null,
    city: pet.city ?? null,
    state: pet.state ?? null,
    photo_url: pet.photos?.[0] ?? null,
    source_url: pet.url,
    is_available: true,
    last_synced_at: new Date(),
  };

  const [row] = await db
    .insert(savedPets)
    .values(values)
    .onConflictDoUpdate({
      target: savedPets.nkn_pet_id,
      set: values,
    })
    .returning();

  return row;
}

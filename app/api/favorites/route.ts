import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { favorites, savedPets } from "@/libs/db/schema";
import { apiError, nknErrorResponse, requireUser } from "@/libs/api";
import { ensureProfile } from "@/libs/profiles";
import { nknFetch } from "@/libs/nkn";
import { upsertSavedPet } from "@/libs/saved-pets";
import { favoriteBody } from "@/libs/schemas";
import type { Pet } from "@/libs/types";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const rows = await db
    .select({ pet: savedPets })
    .from(favorites)
    .innerJoin(savedPets, eq(favorites.saved_pet_id, savedPets.id))
    .where(eq(favorites.user_id, user.id))
    .orderBy(desc(favorites.created_at));

  return NextResponse.json({
    favorites: rows.map((row) => row.pet),
  });
}

export async function POST(request: NextRequest) {
  const { user, error } = await requireUser();
  if (error) return error;

  const body = favoriteBody.safeParse(
    await request.json().catch(() => null)
  );

  if (!body.success) {
    return apiError("nkn_pet_id must be a positive integer", 400);
  }

  let pet: Pet;

  try {
    pet = await nknFetch<Pet>(`pets/${body.data.nkn_pet_id}`);
  } catch (err) {
    return nknErrorResponse(
      err,
      "Unable to retrieve this dog",
      [400, 404, 429]
    );
  }

  await ensureProfile(user);

  const savedPet = await upsertSavedPet(pet);

  await db
    .insert(favorites)
    .values({ user_id: user.id, saved_pet_id: savedPet.id })
    .onConflictDoNothing();

  return NextResponse.json({ favorite: savedPet }, { status: 201 });
}

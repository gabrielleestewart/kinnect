import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { favorites, savedPets } from "@/libs/db/schema";
import { apiError, nknErrorResponse, requireUser } from "@/libs/api";
import { ensureProfile } from "@/libs/profiles";
import { savePet } from "@/libs/saved-pets";
import { favoriteBody } from "@/libs/schemas";

export async function GET() {
  const { user, error } = await requireUser();
  if (error) return error;

  const rows = await db
    .select({ pet: savedPets })
    .from(favorites)
    .innerJoin(savedPets, eq(favorites.saved_pet_id, savedPets.id))
    .where(
      and(
        eq(favorites.user_id, user.id),
        eq(savedPets.is_available, true)
      )
    )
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
    return apiError("Invalid pet ID", 400);
  }

  try {
    await ensureProfile(user);

    const pet = await savePet(body.data.nkn_pet_id);

    await db
      .insert(favorites)
      .values({ user_id: user.id, saved_pet_id: pet.id })
      .onConflictDoNothing();

    return NextResponse.json(pet, { status: 201 });
  } catch (err) {
    return nknErrorResponse(err, "Unable to save dog", [404, 429]);
  }
}

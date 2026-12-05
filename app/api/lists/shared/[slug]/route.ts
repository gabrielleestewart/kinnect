import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { adoptionLists, profiles } from "@/libs/db/schema";
import { apiError } from "@/libs/api";
import { getListPets } from "@/libs/lists";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const [result] = await db
    .select({
      id: adoptionLists.id,
      title: adoptionLists.title,
      description: adoptionLists.description,
      ownerName: profiles.display_name,
    })
    .from(adoptionLists)
    .innerJoin(profiles, eq(adoptionLists.user_id, profiles.id))
    .where(
      and(
        eq(adoptionLists.share_slug, slug),
        eq(adoptionLists.is_shared, true)
      )
    );

  if (!result) {
    return apiError("Shared list not found", 404);
  }

  return NextResponse.json({
    title: result.title,
    description: result.description,
    ownerName: result.ownerName?.trim() || "A Kinnect member",
    pets: await getListPets(result.id),
  });
}

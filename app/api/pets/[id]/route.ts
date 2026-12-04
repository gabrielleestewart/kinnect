import { NextResponse } from "next/server";
import { nknFetch } from "@/libs/nkn";
import { apiError, nknErrorResponse } from "@/libs/api";
import { Pet } from "@/libs/types";
import { withName } from "@/libs/pet-utils";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!/^\d+$/.test(id)) {
    return apiError("Invalid pet ID", 400);
  }

  try {
    const pet = await nknFetch<Pet>(`pets/${id}`);

    if (pet.section && pet.section !== "adoption") {
      return apiError("Pet is not available for adoption", 404);
    }

    return NextResponse.json(withName(pet));
  } catch (error) {
    return nknErrorResponse(
      error,
      "Unable to retrieve this dog",
      [400, 404, 429]
    );
  }
}

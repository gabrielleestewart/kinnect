import { NextResponse } from "next/server";
import { nknFetch, NknError } from "@/libs/nkn";
import { Pet } from "@/libs/types";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json(
      { error: "Invalid pet ID" },
      { status: 400 }
    );
  }

  try {
    const pet = await nknFetch<Pet>(`pets/${id}`);

    if (pet.section && pet.section !== "adoption") {
      return NextResponse.json(
        { error: "Pet is not available for adoption" },
        { status: 404 }
      );
    }

    return NextResponse.json(pet);
  } catch (error) {
    const status =
      error instanceof NknError &&
      [400, 404, 429].includes(error.status)
        ? error.status
        : 502;

    return NextResponse.json(
      { error: "Unable to retrieve this dog" },
      { status }
    );
  }
}
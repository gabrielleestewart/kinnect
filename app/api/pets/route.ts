import { NextRequest, NextResponse } from "next/server";
import { nknFetch } from "@/libs/nkn";
import { apiError, nknErrorResponse } from "@/libs/api";
import type { PetResponse } from "@/libs/types";
import { withName } from "@/libs/pet-utils";

export async function GET(request: NextRequest) {
  const incoming = request.nextUrl.searchParams;

  const allowed = [
    "zip",
    "radius",
    "state",
    "city",
    "breed",
    "size",
    "age",
    "sex",
    "goodWith",
    "fixed",
    "limit",
    "page",
  ];

  const params = new URLSearchParams({
    species: "dog",
    limit: "24",
    page: "1",
  });

  for (const key of allowed) {
    const value = incoming.get(key);

    if (value) {
      params.set(key, value);
    }
  }

  if (params.has("zip") &&
      !/^\d{5}$/.test(params.get("zip")!)) {
    return apiError("Enter a valid ZIP code", 400);
  }

  try {
    const data = await nknFetch<PetResponse>(
      "pets",
      params
    );

    return NextResponse.json({
      ...data,
      pets: data.pets.map(withName),
    });
  } catch (error) {
    return nknErrorResponse(error, "Unable to retrieve dogs");
  }
}

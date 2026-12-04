import { NextRequest, NextResponse } from "next/server";
import { nknFetch, NknError } from "@/libs/nkn";
import type { PetResponse } from "@/libs/types";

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
    return NextResponse.json(
      { error: "Enter a valid ZIP code" },
      { status: 400 }
    );
  }

  try {
    const data = await nknFetch<PetResponse>(
      "pets",
      params
    );

    return NextResponse.json(data);
  } catch (error) {
    const status =
      error instanceof NknError &&
      [400, 429].includes(error.status)
        ? error.status
        : 502;

    return NextResponse.json(
      { error: "Unable to retrieve dogs" },
      { status }
    );
  }
}
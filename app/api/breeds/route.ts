import { NextRequest, NextResponse } from "next/server";
import { nknFetch } from "@/libs/nkn";
import { apiError, nknErrorResponse } from "@/libs/api";

export async function GET(request: NextRequest) {
  const species =
    request.nextUrl.searchParams.get("species");

  if (!species) {
    return apiError("Species is required", 400);
  }

  try {
    const params = new URLSearchParams({ species });

    const data = await nknFetch("breeds", params);

    return NextResponse.json(data);
  } catch (error) {
    return nknErrorResponse(error, "Unable to retrieve breeds");
  }
}

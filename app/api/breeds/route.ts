import { NextRequest, NextResponse } from "next/server";
import { nknFetch, NknError } from "@/libs/nkn";

export async function GET(request: NextRequest) {
  const species =
    request.nextUrl.searchParams.get("species");

  if (!species) {
    return NextResponse.json(
      { error: "Species is required" },
      { status: 400 }
    );
  }

  try {
    const params = new URLSearchParams({ species });

    const data = await nknFetch("breeds", params);

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Unable to retrieve breeds" },
      {
        status:
          error instanceof NknError &&
          [400, 429].includes(error.status)
            ? error.status
            : 502,
      }
    );
  }
}
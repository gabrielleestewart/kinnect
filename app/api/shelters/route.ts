import { NextRequest, NextResponse } from "next/server";
import { nknFetch } from "@/libs/nkn";
import { nknErrorResponse } from "@/libs/api";

export async function GET(request: NextRequest) {
  const incoming = request.nextUrl.searchParams;

  const params = new URLSearchParams({
    limit: "20",
  });

  for (const key of [
    "zip",
    "radius",
    "state",
    "city",
    "limit",
  ]) {
    const value = incoming.get(key);

    if (value) params.set(key, value);
  }

  try {
    const data = await nknFetch("shelters", params);

    return NextResponse.json(data);
  } catch (error) {
    return nknErrorResponse(error, "Unable to retrieve shelters");
  }
}

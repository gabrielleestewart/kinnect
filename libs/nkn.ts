import "server-only";

const BASE_URL =
  "https://www.nokillnetwork.org/api/v1";

export class NknError extends Error {
  constructor(public status: number, detail = "") {
    super(`External API returned ${status}${detail ? `: ${detail}` : ""}`);
  }
}

export async function nknFetch<T>(
  endpoint: string,
  params?: URLSearchParams
): Promise<T> {
  const key = process.env.NKN_API_KEY;

  if (!key) {
    throw new Error("NKN_API_KEY is missing");
  }

  const url = new URL(`${BASE_URL}/${endpoint}`);

  if (params) {
    url.search = params.toString();
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const detail = (await response.text().catch(() => "")).slice(0, 200);
    throw new NknError(response.status, detail);
  }

  return response.json();
}
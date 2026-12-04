import test, { describe, before, after } from "node:test";
import assert from "node:assert/strict";

try {
  process.loadEnvFile(".env");
} catch {}

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const ZIP = process.env.TEST_ZIP ?? "20011";

async function request(path, init = {}) {
  const res = await fetch(BASE + path, { redirect: "manual", ...init });
  const text = await res.text();

  let body = null;
  try {
    body = JSON.parse(text);
  } catch {}

  return { res, body };
}

describe("server", () => {
  test("home page loads", async () => {
    const { res } = await request("/");
    assert.equal(res.status, 200);
  });
});

describe("public dog data", () => {
  let firstPet;

  test("GET /api/pets returns dogs for a ZIP code", async () => {
    const { res, body } = await request(
      `/api/pets?zip=${ZIP}&radius=50&limit=3`
    );

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body.pets));
    assert.ok(body.pets.length > 0 && body.pets.length <= 3);

    for (const pet of body.pets) {
      assert.equal(typeof pet.id, "number");
      assert.equal(typeof pet.name, "string");
      assert.equal(pet.species, "dog");
      assert.match(pet.url, /^https:\/\//);
    }

    firstPet = body.pets[0];
  });

  test("GET /api/pets rejects a bad ZIP code", async () => {
    const { res, body } = await request("/api/pets?zip=abc");
    assert.equal(res.status, 400);
    assert.equal(typeof body.error, "string");
  });

  test("GET /api/pets/[id] returns one dog", async () => {
    const { res, body } = await request(`/api/pets/${firstPet.id}`);
    assert.equal(res.status, 200);
    assert.equal(body.id, firstPet.id);
  });

  test("GET /api/pets/[id] rejects a bad ID", async () => {
    const { res } = await request("/api/pets/abc");
    assert.equal(res.status, 400);
  });

  test("GET /api/breeds returns breeds for dogs", async () => {
    const { res, body } = await request("/api/breeds?species=dog");
    assert.equal(res.status, 200);
    assert.ok(body.breeds.length > 0);
    assert.equal(typeof body.breeds[0].breed, "string");
  });

  test("GET /api/breeds requires a species", async () => {
    const { res } = await request("/api/breeds");
    assert.equal(res.status, 400);
  });

  test("GET /api/shelters returns shelters for a ZIP code", async () => {
    const { res, body } = await request(`/api/shelters?zip=${ZIP}&limit=3`);
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body.shelters));
  });
});

describe("signed-out access", () => {
  const json = {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nkn_pet_id: 1 }),
  };

  for (const [method, path] of [
    ["GET", "/api/profile"],
    ["PUT", "/api/profile"],
    ["GET", "/api/favorites"],
    ["POST", "/api/favorites"],
    ["DELETE", "/api/favorites/1"],
  ]) {
    test(`${method} ${path} returns 401`, async () => {
      const { res, body } = await request(path, {
        method,
        ...(method === "GET" || method === "DELETE" ? {} : json),
      });

      assert.equal(res.status, 401);
      assert.equal(body.error, "Not signed in");
    });
  }

  for (const path of ["/favorites", "/lists", "/profile"]) {
    test(`${path} page redirects to /login`, async () => {
      const { res } = await request(path);
      assert.ok([302, 307, 308].includes(res.status));
      assert.match(res.headers.get("location"), /\/login$/);
    });
  }
});

const hasLogin = process.env.TEST_EMAIL && process.env.TEST_PASSWORD;

describe("signed-in favorites and profile", { skip: !hasLogin }, () => {
  let cookie = "";
  let petId;

  const authed = (path, init = {}) =>
    request(path, {
      ...init,
      headers: { ...init.headers, Cookie: cookie },
    });

  const jsonInit = (method, data) => ({
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  before(async () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    const login = await fetch(
      `${supabaseUrl}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({
          email: process.env.TEST_EMAIL,
          password: process.env.TEST_PASSWORD,
        }),
      }
    );

    assert.equal(login.status, 200, "test account could not sign in");

    const session = await login.json();
    const name = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
    const value =
      "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");

    const chunks = value.match(/.{1,3180}/g);

    cookie =
      chunks.length === 1
        ? `${name}=${value}`
        : chunks.map((c, i) => `${name}.${i}=${c}`).join("; ");

    const { body } = await request(
      `/api/pets?zip=${ZIP}&radius=50&limit=1`
    );
    petId = body.pets[0].id;
  });

  after(async () => {
    if (petId) await authed(`/api/favorites/${petId}`, { method: "DELETE" });
  });

  test("GET /api/profile returns the profile", async () => {
    const { res, body } = await authed("/api/profile");
    assert.equal(res.status, 200);
    assert.equal(typeof body.id, "string");
  });

  test("PUT /api/profile rejects an unknown size", async () => {
    const { res } = await authed(
      "/api/profile",
      jsonInit("PUT", { preferred_size: "gigantic" })
    );
    assert.equal(res.status, 400);
  });

  test("PUT /api/profile updates preferences", async () => {
    const { res, body } = await authed(
      "/api/profile",
      jsonInit("PUT", { preferred_size: "medium" })
    );
    assert.equal(res.status, 200);
    assert.equal(body.preferred_size, "medium");
  });

  test("POST /api/favorites saves a dog", async () => {
    const { res, body } = await authed(
      "/api/favorites",
      jsonInit("POST", { nkn_pet_id: petId })
    );
    assert.equal(res.status, 201);
    assert.equal(body.nkn_pet_id, petId);
  });

  test("saving the same dog twice creates one favorite", async () => {
    await authed("/api/favorites", jsonInit("POST", { nkn_pet_id: petId }));

    const { body } = await authed("/api/favorites");
    const matches = body.favorites.filter((p) => p.nkn_pet_id === petId);
    assert.equal(matches.length, 1);
  });

  test("POST /api/favorites rejects a bad ID", async () => {
    const { res } = await authed(
      "/api/favorites",
      jsonInit("POST", { nkn_pet_id: "abc" })
    );
    assert.equal(res.status, 400);
  });

  test("DELETE /api/favorites/[id] removes the favorite", async () => {
    const del = await authed(`/api/favorites/${petId}`, { method: "DELETE" });
    assert.equal(del.res.status, 204);

    const { body } = await authed("/api/favorites");
    assert.ok(!body.favorites.some((p) => p.nkn_pet_id === petId));
  });
});

import test, { describe, before, after } from "node:test";
import assert from "node:assert/strict";
import {
  hasLogin,
  request,
  jsonInit,
  signIn,
  withCookie,
  firstPetId,
} from "./helpers.mjs";

describe("shared lists, signed out", () => {
  test("an unknown share link returns 404", async () => {
    const { res, body } = await request("/api/lists/shared/not-a-real-slug");
    assert.equal(res.status, 404);
    assert.equal(typeof body.error, "string");
  });
});

describe("adoption lists, signed in", { skip: !hasLogin }, () => {
  let authed;
  let petId;
  let list;

  before(async () => {
    authed = withCookie(await signIn());
    petId = await firstPetId();
  });

  after(async () => {
    if (list) await authed(`/api/lists/${list.id}`, { method: "DELETE" });
  });

  test("POST /api/lists creates a private list", async () => {
    const { res, body } = await authed(
      "/api/lists",
      jsonInit("POST", { title: "  Test list  ", description: "For tests" })
    );

    assert.equal(res.status, 201);
    assert.equal(body.title, "Test list");
    assert.equal(body.is_shared, false);
    assert.equal(typeof body.share_slug, "string");

    list = body;
  });

  test("POST /api/lists rejects an empty title", async () => {
    const { res } = await authed(
      "/api/lists",
      jsonInit("POST", { title: "   " })
    );
    assert.equal(res.status, 400);
  });

  test("GET /api/lists includes the new list with 0 dogs", async () => {
    const { res, body } = await authed("/api/lists");
    assert.equal(res.status, 200);

    const found = body.lists.find((l) => l.id === list.id);
    assert.ok(found);
    assert.equal(found.itemCount, 0);
  });

  test("GET /api/lists/[id] rejects an ID that is not a UUID", async () => {
    const { res } = await authed("/api/lists/abc");
    assert.equal(res.status, 400);
  });

  test("POST /api/lists/[id]/items adds a dog with a note", async () => {
    const { res, body } = await authed(
      `/api/lists/${list.id}/items`,
      jsonInit("POST", { nkn_pet_id: petId, note: "Meet Saturday" })
    );
    assert.equal(res.status, 201);
    assert.equal(body.note, "Meet Saturday");
  });

  test("adding the same dog twice keeps one entry", async () => {
    const { res } = await authed(
      `/api/lists/${list.id}/items`,
      jsonInit("POST", { nkn_pet_id: petId })
    );
    assert.equal(res.status, 200);

    const { body } = await authed(`/api/lists/${list.id}`);
    assert.equal(body.pets.length, 1);
    assert.equal(body.pets[0].nkn_pet_id, petId);
    assert.equal(body.pets[0].note, "Meet Saturday");
  });

  test("the list count goes up to 1", async () => {
    const { body } = await authed("/api/lists");
    assert.equal(body.lists.find((l) => l.id === list.id).itemCount, 1);
  });

  test("a private list cannot be read through its share link", async () => {
    const { res } = await request(`/api/lists/shared/${list.share_slug}`);
    assert.equal(res.status, 404);
  });

  test("PATCH /api/lists/[id] turns on sharing", async () => {
    const { res, body } = await authed(
      `/api/lists/${list.id}`,
      jsonInit("PATCH", { is_shared: true })
    );
    assert.equal(res.status, 200);
    assert.equal(body.is_shared, true);
  });

  test("a shared list is readable without signing in", async () => {
    const { res, body } = await request(`/api/lists/shared/${list.share_slug}`);
    assert.equal(res.status, 200);
    assert.equal(body.title, "Test list");
    assert.equal(typeof body.ownerName, "string");
    assert.equal(body.pets.length, 1);
    assert.equal(body.id, undefined);
  });

  test("turning sharing off hides the link again", async () => {
    await authed(`/api/lists/${list.id}`, jsonInit("PATCH", { is_shared: false }));

    const { res } = await request(`/api/lists/shared/${list.share_slug}`);
    assert.equal(res.status, 404);
  });

  test("DELETE /api/lists/[id]/items/[id] removes the dog", async () => {
    const del = await authed(`/api/lists/${list.id}/items/${petId}`, {
      method: "DELETE",
    });
    assert.equal(del.res.status, 204);

    const { body } = await authed(`/api/lists/${list.id}`);
    assert.equal(body.pets.length, 0);
  });

  test("DELETE /api/lists/[id] removes the list", async () => {
    const del = await authed(`/api/lists/${list.id}`, { method: "DELETE" });
    assert.equal(del.res.status, 204);

    const { res } = await authed(`/api/lists/${list.id}`);
    assert.equal(res.status, 404);

    list = null;
  });
});

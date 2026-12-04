import test, { describe } from "node:test";
import assert from "node:assert/strict";
import {
  favoriteBody,
  listCreateBody,
  listUpdateBody,
  listItemBody,
  profileUpdateBody,
} from "../../libs/schemas.ts";

describe("favoriteBody", () => {
  test("accepts a positive whole number", () => {
    assert.ok(favoriteBody.safeParse({ nkn_pet_id: 2206462 }).success);
  });

  for (const bad of ["5", 0, -1, 1.5, null, undefined]) {
    test(`rejects ${JSON.stringify(bad)}`, () => {
      assert.ok(!favoriteBody.safeParse({ nkn_pet_id: bad }).success);
    });
  }
});

describe("listCreateBody", () => {
  test("trims the title", () => {
    const result = listCreateBody.parse({ title: "  Apartment dogs  " });
    assert.equal(result.title, "Apartment dogs");
  });

  test("rejects an empty or whitespace title", () => {
    assert.ok(!listCreateBody.safeParse({ title: "   " }).success);
  });

  test("rejects a title over 100 characters", () => {
    assert.ok(!listCreateBody.safeParse({ title: "a".repeat(101) }).success);
  });
});

describe("listUpdateBody", () => {
  test("accepts a sharing change on its own", () => {
    assert.ok(listUpdateBody.safeParse({ is_shared: true }).success);
  });

  test("rejects a non-boolean sharing value", () => {
    assert.ok(!listUpdateBody.safeParse({ is_shared: "yes" }).success);
  });
});

describe("listItemBody", () => {
  test("accepts a dog with a note", () => {
    assert.ok(
      listItemBody.safeParse({ nkn_pet_id: 12, note: "Meet Saturday" })
        .success
    );
  });

  test("rejects a note over 300 characters", () => {
    assert.ok(
      !listItemBody.safeParse({ nkn_pet_id: 12, note: "a".repeat(301) })
        .success
    );
  });
});

describe("profileUpdateBody", () => {
  test("accepts known size and age values", () => {
    assert.ok(
      profileUpdateBody.safeParse({
        preferred_size: "large",
        preferred_age: "senior",
      }).success
    );
  });

  test("rejects an unknown size", () => {
    assert.ok(!profileUpdateBody.safeParse({ preferred_size: "gigantic" }).success);
  });

  test("rejects a species other than dog", () => {
    assert.ok(!profileUpdateBody.safeParse({ preferred_species: "cat" }).success);
  });

  test("allows clearing a preference with null", () => {
    assert.ok(profileUpdateBody.safeParse({ preferred_breed: null }).success);
  });
});

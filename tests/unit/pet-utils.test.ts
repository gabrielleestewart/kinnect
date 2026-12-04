import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { savedToPet, withName, UNNAMED_DOG } from "../../libs/pet-utils.ts";

const saved = {
  id: "11111111-1111-1111-1111-111111111111",
  nkn_pet_id: 2206462,
  name: "Knight",
  species: "dog",
  breed: "Boerboel",
  sex: "male",
  size: "xlarge",
  age: null,
  city: "Washington",
  state: "DC",
  photo_url: "https://media.nokillnetwork.org/listings/knight.webp",
  source_url: "https://www.nokillnetwork.org/adoption/knight",
  is_available: true,
};

describe("savedToPet", () => {
  test("keeps track of whether the dog is still listed", () => {
    assert.equal(savedToPet(saved).isAvailable, true);
    assert.equal(
      savedToPet({ ...saved, is_available: false }).isAvailable,
      false
    );
  });

  test("uses the nØkill ID as the pet ID", () => {
    assert.equal(savedToPet(saved).id, 2206462);
  });

  test("turns the single photo into a photos list", () => {
    assert.deepEqual(savedToPet(saved).photos, [saved.photo_url]);
  });

  test("gives an empty photos list when there is no photo", () => {
    assert.deepEqual(savedToPet({ ...saved, photo_url: null }).photos, []);
  });

  test("points the listing link at the original page", () => {
    assert.equal(savedToPet(saved).url, saved.source_url);
  });
});


describe("withName", () => {
  const pet = { id: 1, name: "Knight", species: "dog", url: "https://x.org/1" };

  test("keeps a real name", () => {
    assert.equal(withName(pet).name, "Knight");
  });

  test("gives a placeholder when the name is missing", () => {
    assert.equal(withName({ ...pet, name: null as unknown as string }).name, UNNAMED_DOG);
    assert.equal(withName({ ...pet, name: "   " }).name, UNNAMED_DOG);
  });
});

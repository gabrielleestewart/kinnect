import type { Pet, SavedPet } from "@/libs/types";

export function savedToPet(saved: SavedPet): Pet {
  return {
    id: saved.nkn_pet_id,
    name: saved.name,
    species: saved.species,
    breed: saved.breed,
    sex: saved.sex,
    size: saved.size,
    age: saved.age,
    city: saved.city,
    state: saved.state,
    photos: saved.photo_url ? [saved.photo_url] : [],
    url: saved.source_url,
    isAvailable: saved.is_available,
  };
}

export const UNNAMED_DOG = "Unnamed dog";

export function withName(pet: Pet): Pet {
  const name = typeof pet.name === "string" ? pet.name.trim() : "";
  return { ...pet, name: name || UNNAMED_DOG };
}

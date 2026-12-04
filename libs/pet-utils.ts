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

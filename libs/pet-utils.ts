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


const DAY = 24 * 60 * 60 * 1000;

export const NEW_LISTING_DAYS = 7;

export function listedDaysAgo(postedAt?: string | null): number | null {
  if (!postedAt) return null;

  const time = new Date(postedAt).getTime();
  if (Number.isNaN(time)) return null;

  return Math.max(0, Math.floor((Date.now() - time) / DAY));
}

export function isNewListing(postedAt?: string | null): boolean {
  const days = listedDaysAgo(postedAt);
  return days !== null && days < NEW_LISTING_DAYS;
}

export function listedLabel(postedAt?: string | null): string | null {
  const days = listedDaysAgo(postedAt);
  if (days === null) return null;

  if (days === 0) return "Listed today";
  if (days === 1) return "Listed yesterday";
  if (days < 14) return `Listed ${days} days ago`;
  if (days < 60) return `Listed ${Math.floor(days / 7)} weeks ago`;
  if (days < 730) return `Listed ${Math.floor(days / 30)} months ago`;
  return `Listed ${Math.floor(days / 365)} years ago`;
}

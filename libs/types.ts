export type Pet = {
  id: number;
  section?: string;
  name: string;
  species: string;
  breed?: string | null;
  sex?: string | null;
  size?: string | null;
  age?: string | null;
  city?: string | null;
  state?: string | null;
  description?: string | null;
  photos?: string[];
  url: string;
  postedAt?: string;
  isAvailable?: boolean;
};

export type PetResponse = {
  pets: Pet[];
  page: number;
  total?: number | null;
};

export type Shelter = {
  id: number;
  name: string;
  city?: string;
  state?: string;
  website?: string;
  phone?: string;
  hours?: string;
  howToAdopt?: string;
  rating?: number;
  reviewCount?: number;
  distanceMiles?: number;
  url: string;
};

export type Profile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  preferred_species: string;
  preferred_size: string | null;
  preferred_age: string | null;
  preferred_breed: string | null;
};

export type SavedPet = {
  id: string;
  nkn_pet_id: number;
  name: string;
  species: string;
  breed: string | null;
  sex: string | null;
  size: string | null;
  age: string | null;
  city: string | null;
  state: string | null;
  photo_url: string | null;
  source_url: string;
  is_available: boolean;
};

export type AdoptionList = {
  id: string;
  title: string;
  description: string | null;
  is_shared: boolean;
  share_slug: string;
  itemCount?: number;
};
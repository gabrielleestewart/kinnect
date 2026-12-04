import { z } from "zod";

const petId = z.number().int().positive();

export const favoriteBody = z.object({
  nkn_pet_id: petId,
});

export const listCreateBody = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullable().optional(),
});

export const listUpdateBody = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  is_shared: z.boolean().optional(),
});

export const listItemBody = z.object({
  nkn_pet_id: petId,
  note: z.string().trim().max(300).nullable().optional(),
});

export const profileUpdateBody = z.object({
  display_name: z.string().trim().min(1).max(50).optional(),
  avatar_url: z.string().url().nullable().optional(),
  preferred_species: z.string().max(30).optional(),
  preferred_size: z.string().max(30).nullable().optional(),
  preferred_age: z.string().max(30).nullable().optional(),
  preferred_breed: z.string().max(100).nullable().optional(),
});

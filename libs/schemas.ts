import { z } from "zod";

const petId = z.number().int().positive();

export const listId = z.string().uuid();

export const favoriteBody = z.object({
  nkn_pet_id: petId,
});

export const listCreateBody = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(1000).nullable().optional(),
});

export const listUpdateBody = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  is_shared: z.boolean().optional(),
});

export const listItemBody = z.object({
  nkn_pet_id: petId,
  note: z.string().trim().max(1000).nullable().optional(),
});

export const profileUpdateBody = z.object({
  display_name: z.string().trim().min(1).max(80).optional(),
  avatar_url: z.string().max(500).nullable().optional(),
  preferred_species: z.literal("dog").optional(),
  preferred_size: z
    .enum(["small", "medium", "large", "xlarge"])
    .nullable()
    .optional(),
  preferred_age: z
    .enum(["baby", "young", "adult", "senior"])
    .nullable()
    .optional(),
  preferred_breed: z.string().max(100).nullable().optional(),
});

import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  primaryKey,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),

  display_name: text("display_name")
    .notNull()
    .default(""),

  avatar_url: text("avatar_url"),

  preferred_species: text("preferred_species")
    .default("dog"),

  preferred_size: text("preferred_size"),
  preferred_age: text("preferred_age"),
  preferred_breed: text("preferred_breed"),

  created_at: timestamp("created_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const savedPets = pgTable("saved_pets", {
  id: uuid("id").defaultRandom().primaryKey(),

  nkn_pet_id: integer("nkn_pet_id")
    .unique()
    .notNull(),

  name: text("name").notNull(),
  species: text("species").notNull(),
  breed: text("breed"),
  sex: text("sex"),
  size: text("size"),
  age: text("age"),
  city: text("city"),
  state: text("state"),
  photo_url: text("photo_url"),
  source_url: text("source_url").notNull(),

  is_available: boolean("is_available")
    .default(true),

  last_synced_at: timestamp("last_synced_at", {
    withTimezone: true,
  }).defaultNow(),
});

export const favorites = pgTable(
  "favorites",
  {
    user_id: uuid("user_id")
      .notNull()
      .references(() => profiles.id, {
        onDelete: "cascade",
      }),

    saved_pet_id: uuid("saved_pet_id")
      .notNull()
      .references(() => savedPets.id, {
        onDelete: "cascade",
      }),

    created_at: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow(),
  },
  (table) => [
    primaryKey({
      columns: [table.user_id, table.saved_pet_id],
    }),
  ]
);

export const adoptionLists = pgTable(
  "adoption_lists",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    user_id: uuid("user_id")
      .notNull()
      .references(() => profiles.id, {
        onDelete: "cascade",
      }),

    title: text("title").notNull(),
    description: text("description"),

    is_shared: boolean("is_shared").default(false),

    share_slug: text("share_slug")
      .unique()
      .notNull(),

    created_at: timestamp("created_at", {
      withTimezone: true,
    }).defaultNow(),

    updated_at: timestamp("updated_at", {
      withTimezone: true,
    }).defaultNow(),
  }
);

export const adoptionListItems = pgTable(
  "adoption_list_items",
  {
    adoption_list_id: uuid("adoption_list_id")
      .notNull()
      .references(() => adoptionLists.id, {
        onDelete: "cascade",
      }),

    saved_pet_id: uuid("saved_pet_id")
      .notNull()
      .references(() => savedPets.id, {
        onDelete: "cascade",
      }),

    note: text("note"),

    added_at: timestamp("added_at", {
      withTimezone: true,
    }).defaultNow(),
  },
  (table) => [
    primaryKey({
      columns: [
        table.adoption_list_id,
        table.saved_pet_id,
      ],
    }),
  ]
);
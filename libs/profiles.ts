import "server-only";
import type { User } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/libs/db";
import { profiles } from "@/libs/db/schema";

export async function ensureProfile(user: User) {
  const displayName =
    typeof user.user_metadata?.display_name === "string"
      ? user.user_metadata.display_name
      : "";

  await db
    .insert(profiles)
    .values({ id: user.id, display_name: displayName })
    .onConflictDoNothing();

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, user.id));

  return profile;
}

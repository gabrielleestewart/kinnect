# Kinnect

Team Gabriennedy: Kennedy Cameron and Gabrielle Stewart. COMP 426, Fall 2026.

Kinnect is a pet adoption website that helps people find a dog that actually fits their life, then keep track of the ones they love. We're starting with dogs and building so that other animals can join later.

Every dog on Kinnect is a real, adoptable pet pulled from The nØkill Network. Each listing links back to the shelter or rescue it came from, because the goal is getting dogs into homes, not keeping you on our site.

## What you can do

1. **Discover dogs.** Browse adoptable dogs with photos, breed, age, size, and location.
2. **Search and filter.** Narrow by ZIP code, distance, breed, size, age, sex, and how they do with kids, dogs, or cats. If you've saved preferences, your filters start filled in.
3. **Favorite dogs.** Heart a dog to save it to your account.
4. **Build adoption lists.** Group dogs into lists like "Apartment friendly" or "Meet this weekend," add notes, and keep them private or share them with a link so your family can weigh in.
5. **Make a profile.** Set a display name and photo, plus the kind of dog you're looking for.
6. **Find shelters.** See nearby shelters and rescues with their contact info and how to adopt.

Favorites, adoption lists, and profiles need an account. Browsing dogs and shelters, and viewing a shared list, don't.

## How it's built

| Piece | What we used |
| --- | --- |
| Framework | Next.js (App Router) with TypeScript |
| API | REST route handlers in `app/api` |
| Database | Supabase Postgres, accessed with Drizzle ORM |
| Auth and storage | Supabase Auth (email and password) and Supabase Storage |
| Dog data | The nØkill Network API (read only, called from the server) |
| Hosting | Vercel |

The database has five tables: `profiles`, `saved_pets`, `favorites`, `adoption_lists`, and `adoption_list_items`. `favorites` and `adoption_list_items` are the many-to-many links between users, lists, and dogs. The full schema and endpoint list are in our Schema and API Documentation.

Our API routes check who's signed in, so people can only read and change their own favorites, lists, and profile. Shared lists are readable by anyone with the link.

## Running it locally

You'll need Node 22 (run `nvm use` to match `.nvmrc`), a Supabase project, and a nØkill Network API key (free at nokillnetwork.org/account/developer).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill it in:

   ```bash
   cp .env.example .env
   ```

   | Variable | Where to get it |
   | --- | --- |
   | `DATABASE_URL` | Supabase, Connect, session pooler connection string (port 5432) |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase, Project Settings, API |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase, Project Settings, API |
   | `NKN_API_KEY` | nØkill Network developer page |

   The nØkill key stays on the server. Never put it in a `NEXT_PUBLIC_` variable.

   Use the session pooler (port 5432), not the transaction pooler (port 6543). With the transaction pooler, overlapping requests can hang.

3. Set up the database. The tables come from `libs/db/schema.ts`. Then run `supabase/profiles-trigger.sql` in the Supabase SQL editor so every new account gets a profile row.

4. Start the app:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

In Supabase, turn off email confirmation under Authentication so sign ups work right away, and make the `avatars` storage bucket public.

## Running the tests

```bash
npm test                    # unit tests, nothing else needs to be running
npm run test:integration    # needs npm run dev running in another terminal
```

The integration tests call the real nØkill API. To include the signed-in favorites and profile checks, add a test account's `TEST_EMAIL` and `TEST_PASSWORD` to `.env`.

## Deploying

Kinnect runs on Vercel. Add all four environment variables from the table above in the Vercel project settings, or the build will fail.

## Credits

Dog and shelter data comes from [The nØkill Network](https://www.nokillnetwork.org). Every listing links back to its original page.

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

You need a Supabase project (free) and a nØkill Network API key (free at nokillnetwork.org/account/developer). The steps below set everything up in a few minutes.

### 1. Get the code and install it

This downloads the project, switches to Node 22, and installs everything it needs. It also makes your own `.env` file from the template.

```bash
git clone https://github.com/gabrielleestewart/kinnect.git
cd kinnect
nvm install 22 && nvm use 22
npm install
cp .env.example .env
```

### 2. Add your keys

Open `.env` in your editor and fill in each value. This is how the app connects to your database and to the dog data.

| Variable | Where to get it |
| --- | --- |
| `DATABASE_URL` | Supabase, Connect, **session pooler** connection string (port 5432) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase, Project Settings, API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase, Project Settings, API |
| `NKN_API_KEY` | nØkill Network developer page |
| `CRON_SECRET` | Any long random string. Make one with `openssl rand -hex 32` |

Use the session pooler (port 5432), not the transaction pooler (port 6543). With the transaction pooler, overlapping requests can hang. The nØkill key stays on the server, so never put it in a `NEXT_PUBLIC_` variable.

### 3. Create the tables and start the app

The first command builds our five tables in your Supabase project (only needed for a brand new project). The second starts the site.

```bash
npm run db:push
npm run dev
```

Open http://localhost:3000.

### 4. One-time Supabase setup

These three settings make sign up and profile photos work. You only do them once per Supabase project.

- **Profiles:** in the SQL Editor, paste the contents of `supabase/profiles-trigger.sql` and run it. Every new account then gets a profile row.
- **Sign up:** under Authentication, Sign In / Providers, Email, turn off **Confirm email** so new accounts work right away.
- **Photos:** under Storage, make the `avatars` bucket public.

## Running the tests

The unit tests check our validation and data code and need nothing else running. The integration tests call the real API routes, so start the site first (`npm run dev`) in one terminal, then run them in another.

```bash
npm test
npm run test:integration
```

The integration tests also call the real nØkill API. To include the signed-in tests, make a test account (Supabase, Authentication, Users, Add user, with Auto Confirm User checked) and add its `TEST_EMAIL` and `TEST_PASSWORD` to `.env`. The tests create and delete their own favorites and lists on that account.

## Deploying

Kinnect runs on Vercel. In the Vercel project settings, add every variable from the table above (use the same session pooler `DATABASE_URL`) for Production, Preview, and Development, then redeploy. Then add your Vercel URL under Supabase, Authentication, URL Configuration so sign in works on the live site.

## Credits

Dog and shelter data comes from [The nØkill Network](https://www.nokillnetwork.org). Every listing links back to its original page.

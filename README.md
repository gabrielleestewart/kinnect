# Kinnect 🐾

[![Gabrielle's LinkedIn](https://img.shields.io/badge/linkedin-gabrielle-white?style=for-the-badge&logo=linkedin&labelColor=%230A66C2)](https://linkedin.com/in/gabrielleestewart)
[![Kennedy's LinkedIn](https://img.shields.io/badge/linkedin-kennedy-white?style=for-the-badge&logo=linkedin&labelColor=%230A66C2)](https://linkedin.com/in/kennedy-cameron-4810b4249)

**Their Christmas wish is a home.**

By Team Gabriennedy: Gabrielle Stewart and Kennedy Cameron

Kinnect is a dog adoption website we built as our final project for COMP 426 (Modern Web Programming) at UNC Chapel Hill. It pulls real adoptable dogs from [The nØkill Network](https://www.nokillnetwork.org), so you can search, save the ones you love and send a shortlist to whoever's deciding with you. Every listing links back to its shelter or rescue, because the goal is getting dogs into homes, not keeping you on our site.

[Visit the site](https://getkinnect.vercel.app) · [Watch the demo (11 min)](https://youtu.be/AiGQh8AGSbc)

![Kinnect's home page, with a dog in a holiday sweater](demoImages/home.png)

That's Jericho, Kennedy's dog, on our home page.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Drizzle](https://img.shields.io/badge/Drizzle-C5F74F?style=for-the-badge&logo=drizzle&logoColor=black)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## Why we built it

Finding a dog is one thing. Agreeing on one is another.

## What you can do

| 🔍 Narrow it down | 🐶 Meet a dog |
| --- | --- |
| ![Search filters](demoImages/search.png) | ![A dog's profile page](demoImages/details.png) |
| Filter by location, breed, size, age, sex and whether a dog gets along with kids, dogs or cats. | See photos and key facts, then follow the link to the original listing. |
| **💌 Decide together** | **🏡 Find a shelter** |
| ![A shared adoption list](demoImages/list.png) | ![Shelter results with distances](demoImages/shelters.png) |
| Make lists like "Apartment friendly" or "Meet this weekend," add notes and share by link. | Look up no-kill shelters and rescues, with distances when you search by ZIP. |

You can also favorite dogs and save your preferences to your profile, so you don't start over each visit. Browsing dogs, finding shelters and viewing a shared list need no account. Favorites, lists and profiles do.

## Choices we made

**Ages we can find, clearly labeled.** In a sample of 336 dogs from North Carolina and nearby states, only 5% had an age filled in. Shelters often mention it in the dog's description instead, so we scan for it and mark it with "~" to show it's an estimate. That raised dogs with an age to 46%. When we can't find one, we don't guess.

**Sharing without sign-up.** Asking your family to make accounts just to see a list is a hurdle. A list stays private until you turn sharing on. Then anyone with the link can view it, and you can turn it off again.

**Favorites you can come back to.** We save a copy of each dog you favorite. Telling you when that dog is no longer listed is still on our to-do list.

## How we worked

We're a team of two. We wrote down who each feature was for, planned the database and API, then built on separate branches and reviewed changes through pull requests. The project earned a perfect score.

## How we used AI

- **Delegated:** AI drafted API routes, tests, design changes and the age scanner. The app itself doesn't use AI to guess ages.
- **Decided:** We chose where the dog data comes from, how estimates are labeled and when others can see a list.
- **Checked:** Unit tests cover input validation and data helpers. Integration tests call the app's real API, including signed-out and private-list requests.
- **Caught:** AI wrote a filter that would have hidden unavailable dogs from your favorites. An AI-assisted review flagged it and we fixed it.

## What's next

- Flag dogs that are no longer listed
- Alert you when a new dog matches your filters
- Add cats, rabbits and other animals
- Give the site a new look each season

<details>
<summary><b>For developers: run, test and deploy Kinnect</b></summary>

Our [database](libs/db/schema.ts) has five tables: profiles, saved dogs, favorites, adoption lists and the dogs on each list. The API lives in [`app/api`](app/api). The routes check who's signed in, so people can only read and change their own favorites, lists and profile. Anyone with the link can read a shared list.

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

</details>

## Credits

Dog and shelter data comes from [The nØkill Network](https://www.nokillnetwork.org). Every listing links back to its original page.

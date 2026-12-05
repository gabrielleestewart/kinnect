"use client";

import {
  useEffect,
  useRef,
  useState,
  Suspense,
} from "react";

import { useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";

import DogGrid from "@/components/DogGrid";
import FilterSidebar, {
  Filters,
} from "@/components/Sidebar";

import {
  Pet,
  SavedPet,
  Profile,
} from "@/libs/types";
import {
  AGE_RANGE_LABELS,
  AgeBucket,
  getAgeBucket,
} from "@/libs/description-facts";

const PAGE_SIZE = 24;
const AGE_FETCH_PAGES = 15;

function DogGridSkeleton() {
  return (
    <div
      className="dog-grid"
      role="status"
      aria-label="Finding adoptable dogs"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="dog-card" aria-hidden="true">
          <div className="dog-image skeleton" />
          <div className="p-4 space-y-3">
            <div className="skeleton skeleton-line w-3/4" />
            <div className="skeleton skeleton-line w-1/2" />
            <div className="skeleton skeleton-line w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function DogsContent() {
  const searchParams = useSearchParams();

const [filters, setFilters] = useState<Filters>(() => {
  const initialFilters = Object.fromEntries(
    searchParams.entries()
  );

  if (!initialFilters.zip && !initialFilters.state) {
    initialFilters.state = "NC";
  }

  return initialFilters;
});

  const [pets, setPets] = useState<Pet[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [matchCount, setMatchCount] = useState<number | null>(null);
  const ageCache = useRef<{ key: string; matches: Pet[] } | null>(
    null
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadPets() {
      setLoading(true);
      setError("");

      const { age: ageFilter, ageUnknown, ...apiFilters } = filters;

      const baseParams = new URLSearchParams();

      Object.entries(apiFilters).forEach(([key, value]) => {
        if (value) baseParams.set(key, value);
      });

      if (!baseParams.has("zip") && !baseParams.has("state")) {
        baseParams.set("state", "NC");
      }

      try {
        if (ageFilter || sort) {
          // The API rarely stores an age, so fetch a larger set and
          // filter by stated age or the age found in the description.
          const key = baseParams.toString();
          let matches = ageCache.current?.key === key
            ? ageCache.current.matches
            : null;

          if (!matches) {
            const loadPage = async (number: number) => {
              const params = new URLSearchParams(baseParams);
              params.set("limit", "40");
              params.set("page", String(number));

              const response = await fetch(
                `/api/pets?${params}`,
                { signal: controller.signal }
              );

              if (!response.ok) {
                throw new Error("Failed to load dogs");
              }

              return (await response.json()) as {
                pets: Pet[];
                total?: number | null;
              };
            };

            const first = await loadPage(1);
            const totalPages = Math.min(
              AGE_FETCH_PAGES,
              first.total
                ? Math.ceil(first.total / 40)
                : first.pets.length === 40
                  ? AGE_FETCH_PAGES
                  : 1
            );

            const rest = await Promise.all(
              Array.from(
                { length: Math.max(0, totalPages - 1) },
                (_, index) => loadPage(index + 2)
              )
            );

            const everyone = [first, ...rest].flatMap(
              (result) => result.pets
            );

            matches = everyone;

            ageCache.current = { key, matches };
          }

          const results = ageFilter
            ? matches.filter((pet) => {
                const bucket = getAgeBucket(pet);
                return (
                  bucket === ageFilter ||
                  (ageUnknown === "true" && bucket === null)
                );
              })
            : [...matches];

          if (sort) {
            const time = (pet: Pet) =>
              pet.postedAt ? new Date(pet.postedAt).getTime() : null;

            results.sort((a, b) => {
              const first = time(a);
              const second = time(b);

              if (first === null && second === null) return 0;
              if (first === null) return 1;
              if (second === null) return -1;

              return sort === "oldest"
                ? first - second
                : second - first;
            });
          }

          setMatchCount(ageFilter ? results.length : null);
          setHasMore(page * PAGE_SIZE < results.length);
          setPets(
            results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
          );
          return;
        }

        const params = new URLSearchParams(baseParams);
        params.set("page", String(page));
        params.set("limit", String(PAGE_SIZE));

        const response = await fetch(
          `/api/pets?${params}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to load dogs");
        }

        const data = await response.json();
        setMatchCount(null);
        setHasMore(data.pets.length === PAGE_SIZE);
        setPets(data.pets);
      } catch {
        if (!controller.signal.aborted) {
          setError("Could not retrieve dogs. Try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPets();

    return () => controller.abort();
  }, [filters, page, sort]);

  useEffect(() => {
    fetch("/api/favorites")
      .then(async (response) => {
        if (!response.ok) return;

        const data = await response.json();

        setFavorites(
          data.favorites.map(
            (pet: SavedPet) => pet.nkn_pet_id
          )
        );
      })
      .catch(() => {});
  }, []);

  async function usePreferences() {
    const response = await fetch("/api/profile");

    if (!response.ok) {
      setError("Sign in to use saved preferences.");
      return;
    }

    const profile: Profile = await response.json();

    setFilters({
      ...filters,
      size: profile.preferred_size || "",
      age: profile.preferred_age || "",
      breed: profile.preferred_breed || "",
    });

    setPage(1);
  }

  return (
    <main>
      <section className="bg-[#E2EDE4] text-center py-16">
        <p className="text-[#A62838] font-semibold tracking-[0.15em] text-lg md:text-xl mb-4">
          BRING THEM HOME FOR THE HOLIDAYS
        </p>

        <h1>Find your forever friend</h1>

        <p className="mt-4 text-xl md:text-2xl">
          Every dog deserves a place to call home.
        </p>
      </section>

      <section className="page-container">
        <div className="flex flex-wrap justify-between
                        items-center gap-4 mb-8">

          <div className="flex flex-wrap gap-3">
            <button
              className="primary-button text-xl px-8 py-4"
              onClick={() => setDrawerOpen(true)}
            >
              <SlidersHorizontal size={22} />
              Filters
            </button>

            <button
              className="secondary-button text-xl px-8 py-4"
              onClick={usePreferences}
            >
              Use my preferences
            </button>
          </div>

          <label className="inline-flex flex-row flex-nowrap items-center gap-3 whitespace-nowrap text-lg font-semibold">
            Sort by
            <select
              className="adoption-select"
              style={{ width: "auto" }}
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest listed</option>
              <option value="oldest">Oldest listed</option>
            </select>
          </label>
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          {Object.entries(filters)
            .filter(([key, value]) => value && key !== "ageUnknown")
            .map(([key, value]) => (
              <button
                key={key}
                className={`bg-[#E2EDE4] rounded-full
                           px-5 py-2.5 text-lg ${
                             key === "age"
                               ? "normal-case"
                               : "capitalize"
                           }`}
                onClick={() => {
                  setFilters((old) => ({
                    ...old,
                    [key]: "",
                    ...(key === "age" ? { ageUnknown: "" } : {}),
                  }));

                  setPage(1);
                }}
              >
                {key}:{" "}
                {key === "age"
                  ? (AGE_RANGE_LABELS[value as AgeBucket] ?? value) +
                    (filters.ageUnknown === "true" ? " + no age listed" : "")
                  : value}{" "}
                ×
              </button>
            ))}
        </div>

        <p className="text-lg font-medium text-[#A62838] mb-6">
          About half of listings include an age. Ages marked with ~
          are estimated from the dog&apos;s description, and the rest
          can be shown with &quot;Also show dogs with no age listed.&quot;
        </p>

        {matchCount !== null && !loading && (
          <p className="font-semibold mb-4">
            {matchCount} {matchCount === 1 ? "dog matches" : "dogs match"}{" "}
            that age filter
          </p>
        )}

        {loading ? (
          <DogGridSkeleton />
        ) : error ? (
          <p role="alert">{error}</p>
        ) : (
          <DogGrid pets={pets} favorites={favorites} />
        )}

        <div className="flex justify-center items-center
                        gap-5 mt-10">

          <button
            className="secondary-button"
            disabled={page === 1 || loading}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <span>Page {page}</span>

          <button
            className="primary-button"
            disabled={!hasMore || loading}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </section>

      {drawerOpen && (
        <FilterSidebar
          filters={filters}
          onClose={() => setDrawerOpen(false)}
          onApply={(updated) => {
            setFilters(updated);
            setPage(1);
            setDrawerOpen(false);
          }}
        />
      )}
    </main>
  );
}

export default function DogsPage() {
  return (
    <Suspense fallback={<DogGridSkeleton />}>
      <DogsContent />
    </Suspense>
  );
}
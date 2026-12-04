"use client";

import {
  useEffect,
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
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadPets() {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "24",
      });

      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });

      if (!params.has("zip") && !params.has("state")) {
     params.set("state", "NC");
      }
      try {
        const response = await fetch(
          `/api/pets?${params}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to load dogs");
        }

        const data = await response.json();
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
  }, [filters, page]);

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
      <section className="bg-[#E2EDE4] text-center py-12">
        <p className="text-[#A62838] font-semibold mb-3">
          HOME FOR THE HOLIDAYS
        </p>

        <h1>Find your forever friend</h1>

        <p className="mt-3">
          Every dog deserves a place to call home.
        </p>
      </section>

      <section className="page-container">
        <div className="flex flex-wrap justify-between
                        items-center gap-4 mb-8">

          <div className="flex flex-wrap gap-3">
            <button
              className="secondary-button"
              onClick={() => setDrawerOpen(true)}
            >
              <SlidersHorizontal size={18} />
              Filters
            </button>

            <button
              className="secondary-button"
              onClick={usePreferences}
            >
              Use my preferences
            </button>
          </div>

          <p>
            {loading ? "Searching..." :
              `${pets.length} dogs on this page`}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          {Object.entries(filters)
            .filter(([, value]) => value)
            .map(([key, value]) => (
              <button
                key={key}
                className="bg-[#E2EDE4] rounded-full
                           px-4 py-2 text-sm capitalize"
                onClick={() => {
                  setFilters((old) => ({
                    ...old,
                    [key]: "",
                  }));

                  setPage(1);
                }}
              >
                {key}: {value} ×
              </button>
            ))}
        </div>

        {loading ? (
          <p>Finding adoptable dogs...</p>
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
            disabled={pets.length < 24 || loading}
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
    <Suspense fallback={<p>Loading dogs...</p>}>
      <DogsContent />
    </Suspense>
  );
}
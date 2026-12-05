"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Heart, ListPlus } from "lucide-react";

import Hero from "@/components/Hero";
import DogGrid from "@/components/DogGrid";
import { Pet, SavedPet } from "@/libs/types";

export default function HomePage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDogs() {
      try {
        const response = await fetch("/api/pets?state=NC&limit=8");

        if (!response.ok) {
          throw new Error("Unable to retrieve dogs");
        }

        const data = await response.json();
        setPets(data.pets);
      } catch {
        setError("We couldn't load the dogs right now.");
      } finally {
        setLoading(false);
      }
    }

    loadDogs();

    fetch("/api/favorites")
      .then(async (res) => {
        if (!res.ok) return;

        const data = await res.json();

        setFavorites(
          data.favorites.map(
            (pet: SavedPet) => pet.nkn_pet_id
          )
        );
      })
      .catch(() => {});
  }, []);

  return (
    <main>
      <Hero />

      <section className="page-container pb-0">
        <div className="text-center mb-10">
          <p className="text-[#A62838] font-semibold">
            HOW IT WORKS
          </p>

          <h2 className="text-[#174D36]">
            Three steps to a new best friend
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Search,
              title: "Search",
              text: "Browse adoptable dogs near you by ZIP code, size, age, and breed.",
            },
            {
              icon: Heart,
              title: "Save favorites",
              text: "Tap the heart on any dog to keep your top picks in one place.",
            },
            {
              icon: ListPlus,
              title: "Build a list",
              text: "Group dogs into an adoption list and share it with your family.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="step-card">
              <div className="step-icon">
                <Icon size={30} />
              </div>

              <h3 className="text-2xl text-[#174D36] mb-2">
                {title}
              </h3>

              <p className="text-lg">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page-container">
        <div className="flex items-center justify-between
                        flex-wrap gap-4 mb-8">
          <div>
            <p className="text-[#A62838] font-semibold">
              FIND YOUR FOREVER FRIEND
            </p>

            <h2 className="text-[#174D36]">
              Meet your potential new family
            </h2>

            <p className="text-base mt-1">
              Showing dogs in North Carolina. Enter a ZIP code
              above to search near you.
            </p>
          </div>

          <Link href="/dogs" className="secondary-button">
            View all dogs
          </Link>
        </div>

        {loading ? (
          <p>Finding your new best friends...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : (
          <DogGrid pets={pets} favorites={favorites} />
        )}
      </section>

      <section className="bg-[#A62838] text-white
                          text-center py-16 px-5">
        <h2 className="mb-4">
          A forever home is the greatest gift.
        </h2>

        <p className="max-w-xl mx-auto mb-6">
          Adoption is a lifelong commitment. Find a dog
          that fits your family, not just your holiday plans.
        </p>

        <Link
          href="/shelters"
          className="bg-white text-[#A62838]
                     rounded-full px-6 py-3 inline-block"
        >
          Explore nearby shelters
        </Link>
      </section>
    </main>
  );
}
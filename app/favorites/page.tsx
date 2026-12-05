"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heart } from "lucide-react";

import DogCard from "@/components/DogCard";
import { SavedPet } from "@/libs/types";
import { savedToPet } from "@/libs/pet-utils";

export default function FavoritesPage() {
  const router = useRouter();

  const [pets, setPets] = useState<SavedPet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/favorites")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        if (!res.ok) {
          throw new Error("Unable to load favorites");
        }

        const data = await res.json();

        setPets(data.favorites);
      })
      .catch(() => {
        setError("Unable to load favorites.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <main>
      <section className="bg-[#E2EDE4] text-center py-14 px-5">
        <Heart
          size={40}
          color="#A62838"
          className="mx-auto mb-4"
        />

        <p className="text-[#A62838] font-semibold mb-3">
          YOUR CHRISTMAS WISHLIST
        </p>

        <h1 className="text-[#174D36]">
          My favorite dogs
        </h1>

        <p className="mt-4">
          Keep all the dogs that stole your heart in one place.
        </p>
      </section>

      <section className="page-container">
        <div className="flex justify-between items-center
                        flex-wrap gap-4 mb-8">
          <p className="font-semibold text-lg">
            {loading ? "Loading..." : `${pets.length} saved dogs`}
          </p>

          <Link href="/dogs" className="secondary-button">
            Explore more dogs
          </Link>
        </div>

        {loading ? (
          <p className="text-lg">Finding your favorite dogs...</p>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : !pets.length ? (
          <div className="panel text-center space-y-5">
            <Heart
              size={50}
              color="#A62838"
              className="mx-auto"
            />

            <h2>No favorites yet</h2>

            <p>
              Save a dog by clicking the heart on its card.
            </p>

            <Link href="/dogs" className="primary-button">
              Explore dogs
            </Link>
          </div>
        ) : (
          <div className="dog-grid">
            {pets.map((pet) => (
              <DogCard
                key={pet.id}
                pet={savedToPet(pet)}
                initiallyFavorited
                onRemove={() =>
                  setPets((old) =>
                    old.filter((p) => p.id !== pet.id)
                  )
                }
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
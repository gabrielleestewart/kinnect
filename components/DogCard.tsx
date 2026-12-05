"use client";

import { Heart, MapPin, PawPrint } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Pet } from "@/libs/types";

type Props = {
  pet: Pet;
  initiallyFavorited?: boolean;
  showFavorite?: boolean;
  onRemove?: () => void;
};

export default function DogCard({
  pet,
  initiallyFavorited = false,
  showFavorite = true,
  onRemove,
}: Props) {
  const router = useRouter();

  const [favorited, setFavorited] =
    useState(initiallyFavorited);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggleFavorite() {
    if (loading) return;

    const next = !favorited;

    setFavorited(next);
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        next
          ? "/api/favorites"
          : `/api/favorites/${pet.id}`,
        {
          method: next ? "POST" : "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: next
            ? JSON.stringify({ nkn_pet_id: pet.id })
            : undefined,
        }
      );

      if (response.status === 401) {
        setFavorited(!next);
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to update favorite");
      }

      if (!next) onRemove?.();
    } catch {
      setFavorited(!next);
      setError("Could not update your favorites.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="dog-card">
      <div className="relative overflow-hidden">
        <Link href={`/dogs/${pet.id}`}>
          {pet.photos?.[0] ? (
            <img
              src={pet.photos[0]}
              alt={pet.name}
              className="dog-image"
              loading="lazy"
            />
          ) : (
            <div className="dog-image flex
                            items-center justify-center">
              <PawPrint size={60} />
            </div>
          )}
        </Link>

        {showFavorite && (
          <button
            disabled={loading}
            aria-busy={loading}
            onClick={toggleFavorite}
            aria-label={
              favorited
                ? "Remove from favorites"
                : "Add to favorites"
            }
            aria-pressed={favorited}
            className="absolute top-3 right-3 bg-white
                       rounded-full p-3 shadow-md
                       transition-transform duration-150
                       hover:scale-110 active:scale-90
                       disabled:opacity-70"
          >
            <Heart
              size={23}
              color="#A62838"
              fill={favorited ? "#A62838" : "none"}
            />
          </button>
        )}
      </div>

      <div className="p-5 space-y-2">
        <Link href={`/dogs/${pet.id}`}>
          <h2 className="text-2xl text-[#174D36]">
            {pet.name}
          </h2>
        </Link>

        <p>{pet.breed || "Breed not specified"}</p>

        <p className="text-sm capitalize">
          {[pet.age, pet.size, pet.sex]
            .filter(Boolean)
            .join(" • ") || "Details not specified"}
        </p>

        <p className="flex items-center gap-1 text-sm">
          <MapPin size={15} />
          {[pet.city, pet.state].filter(Boolean).join(", ")
            || "Location not specified"}
        </p>

        {pet.isAvailable === false ? (
          <p className="text-sm font-semibold text-[#A62838]">
            No longer listed
          </p>
        ) : (
          <a
            href={pet.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm underline text-[#174D36]
                       hover:text-[#103B29]"
          >
            Listing from The nØkill Network
          </a>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
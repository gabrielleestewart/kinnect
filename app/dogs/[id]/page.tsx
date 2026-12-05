"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Heart,
  PawPrint,
  ArrowLeft,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

import { Pet, AdoptionList, SavedPet } from "@/libs/types";
import { getPetFacts } from "@/libs/description-facts";
import { listedLabel } from "@/libs/pet-utils";

export default function DogDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [pet, setPet] = useState<Pet | null>(null);
  const [lists, setLists] = useState<AdoptionList[]>([]);
  const [selectedList, setSelectedList] = useState("");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [favorited, setFavorited] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    setPet(null);
    setPhotoIndex(0);
    setMessage("");
    setFavorited(false);

    fetch(`/api/pets/${id}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to retrieve this dog.");
        }

        setPet(await response.json());
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));

    fetch("/api/lists")
      .then(async (res) => {
        if (res.ok) {
          setLists((await res.json()).lists);
        }
      })
      .catch(console.error);

    fetch("/api/favorites")
      .then(async (res) => {
        if (!res.ok) return;

        const data = await res.json();

        setFavorited(
          data.favorites.some(
            (p: SavedPet) => p.nkn_pet_id === Number(id)
          )
        );
      })
      .catch(console.error);
  }, [id]);

  async function favorite() {
    if (saving) return;

    const next = !favorited;

    setFavorited(next);
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        next ? "/api/favorites" : `/api/favorites/${id}`,
        {
          method: next ? "POST" : "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: next
            ? JSON.stringify({ nkn_pet_id: Number(id) })
            : undefined,
        }
      );

      if (response.status === 401) {
        setFavorited(!next);
        router.push("/login");
        return;
      }

      if (response.ok) {
        setMessage(next ? "Dog saved!" : "Favorite removed!");
      } else {
        setFavorited(!next);
        setMessage("Unable to update favorites.");
      }
    } catch {
      setFavorited(!next);
      setMessage("Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  }

  async function addToList() {
    if (!selectedList) {
      router.push("/lists");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `/api/lists/${selectedList}/items`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nkn_pet_id: Number(id),
          }),
        }
      );

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      setMessage(
        response.ok
          ? "Dog added to your adoption list!"
          : "Unable to add dog."
      );
    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="page-container">
        Loading your potential new best friend...
      </p>
    );
  }

  if (!pet) {
    return (
      <main className="page-container">
        <p role="alert">{message}</p>

        <Link href="/dogs" className="primary-button mt-5">
          Back to dogs
        </Link>
      </main>
    );
  }

  const facts = getPetFacts(pet.description);
  const guessedAge = !pet.age && facts.age ? `~${facts.age}` : null;

  return (
    <main className="page-container">
      <Link
        href="/dogs"
        className="flex items-center gap-2 mb-8"
      >
        <ArrowLeft size={18} />
        Back to all dogs
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          {pet.photos?.length ? (
            <div className="relative">
              <img
                src={pet.photos[photoIndex]}
                alt={pet.name}
                className="w-full aspect-square
                           object-cover rounded-3xl"
              />

              {pet.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    className="photo-arrow left-3"
                    onClick={() =>
                      setPhotoIndex(
                        (photoIndex - 1 + pet.photos!.length) %
                          pet.photos!.length
                      )
                    }
                  >
                    <ChevronLeft size={30} />
                  </button>

                  <button
                    type="button"
                    aria-label="Next photo"
                    className="photo-arrow right-3"
                    onClick={() =>
                      setPhotoIndex(
                        (photoIndex + 1) % pet.photos!.length
                      )
                    }
                  >
                    <ChevronRight size={30} />
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="aspect-square bg-[#E2EDE4]
                            rounded-3xl grid place-items-center">
              <PawPrint size={80} />
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-4">
            {pet.photos?.map((photo, index) => (
              <button
                key={index}
                onClick={() => setPhotoIndex(index)}
                aria-label={`View photo ${index + 1}`}
                className={
                  photoIndex === index
                    ? "ring-2 ring-[#174D36] rounded-xl"
                    : "opacity-70 hover:opacity-100 rounded-xl transition-opacity"
                }
              >
                <img
                  src={photo}
                  alt={`${pet.name}, photo ${index + 1}`}
                  className="w-20 h-20 object-cover rounded-xl"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <p className="text-[#A62838] font-semibold">
            LOOKING FOR A FOREVER HOME
          </p>

          <h1 className="text-[#174D36]">
            Meet {pet.name}!
          </h1>

          <p className="breed-line">
            {pet.breed || "Breed not specified"}
          </p>

          {[pet.city, pet.state].filter(Boolean).length > 0 && (
            <p className="location-pill">
              <MapPin size={22} />
              {[pet.city, pet.state].filter(Boolean).join(", ")}
            </p>
          )}

          {listedLabel(pet.postedAt) && (
            <p className="text-lg font-semibold text-[#8A6414]">
              {listedLabel(pet.postedAt)}
            </p>
          )}

          <div className="grid grid-cols-2 gap-4">
            {[
              ["Age", pet.age || guessedAge],
              ["Size", pet.size],
              ["Sex", pet.sex],
              ["Breed", pet.breed],
            ].map(([label, value]) => (
              <div
                key={label}
                className="bg-[#E2EDE4] rounded-xl p-4"
              >
                <p className="text-sm">{label}</p>

                <p
                  className={
                    label === "Age" && guessedAge
                      ? "font-semibold"
                      : "font-semibold capitalize"
                  }
                >
                  {value || "Not specified"}
                </p>

                {label === "Age" && guessedAge && (
                  <p className="text-xs mt-1">came from listing</p>
                )}
              </div>
            ))}
          </div>

          {facts.traits.length > 0 && (
            <div>
              <p className="text-sm font-semibold mb-2">
                Good to know
                <span className="font-normal"> (came from listing)</span>
              </p>

              <div className="flex flex-wrap gap-2">
                {facts.traits.map((trait) => (
                  <span key={trait} className="trait-badge">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            className="red-button w-full"
            onClick={favorite}
            disabled={saving}
          >
            <Heart fill={favorited ? "white" : "none"} />

            {favorited
              ? "Remove favorite"
              : "Save to favorites"}
          </button>

          <select
            aria-label="Choose adoption list"
            className="adoption-select"
            value={selectedList}
            onChange={(e) => setSelectedList(e.target.value)}
          >
            <option value="">Choose an adoption list</option>

            {lists.map((list) => (
              <option key={list.id} value={list.id}>
                {list.title}
              </option>
            ))}
          </select>

          <button
            className="primary-button w-full text-lg py-4"
            onClick={addToList}
            disabled={saving}
          >
            {lists.length
              ? "Add to list"
              : "Create an adoption list"}
          </button>

          {pet.isAvailable === false ? (
            <p className="text-sm font-semibold text-[#A62838]">
              No longer listed
            </p>
          ) : (
            <a
              href={pet.url}
              target="_blank"
              rel="noopener noreferrer"
              className="secondary-button w-full text-lg py-4"
            >
              View original adoption listing
            </a>
          )}

          <p className="text-sm">
            Listing provided by The nØkill Network.
            Contact the listing owner through the original page.
          </p>

          <p role="status">{message}</p>
        </div>
      </div>

      <section className="panel mt-10">
        <h2 className="mb-4 text-[#174D36]">
          About {pet.name}
        </h2>

        <p className="whitespace-pre-line text-lg leading-8">
          {pet.description || "No description provided."}
        </p>
      </section>
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import DogCard from "@/components/DogCard";
import { SavedPet } from "@/libs/types";
import { savedToPet } from "@/libs/pet-utils";

type SharedList = {
  title: string;
  description: string | null;
  ownerName: string;
  pets: SavedPet[];
};

export default function SharedListPage() {
  const { slug } = useParams<{ slug: string }>();

  const [list, setList] = useState<SharedList | null>(null);
  const [message, setMessage] = useState("Loading list...");

  useEffect(() => {
    fetch(`/api/lists/shared/${slug}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(
            "This adoption list is unavailable."
          );
        }

        setList(await res.json());
      })
      .catch((error) => setMessage(error.message));
  }, [slug]);

  if (!list) {
    return (
      <p className="page-container">{message}</p>
    );
  }

  return (
    <main>
      <section className="bg-[#E2EDE4]
                          text-center py-14 px-5">
        <p className="text-[#A62838] mb-3">
          SHARED ADOPTION LIST
        </p>

        <h1>{list.title}</h1>

        <p className="mt-4">
          Created by {list.ownerName}
        </p>

        <p>{list.description}</p>
      </section>

      <section className="page-container">
        {!list.pets.length && (
          <p>No currently available dogs in this list.</p>
        )}

        <div className="dog-grid">
          {list.pets.map((pet) => (
            <DogCard
              key={pet.id}
              pet={savedToPet(pet)}
              showFavorite={false}
            />
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/dogs" className="primary-button">
            Find your own forever friend
          </Link>
        </div>
      </section>
    </main>
  );
}
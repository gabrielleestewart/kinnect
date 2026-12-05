"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import DogCard from "@/components/DogCard";
import { AdoptionList, SavedPet } from "@/libs/types";
import { savedToPet } from "@/libs/pet-utils";

export default function ListPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [list, setList] = useState<AdoptionList | null>(null);
  const [pets, setPets] = useState<SavedPet[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`/api/lists/${id}`)
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        if (!res.ok) throw new Error();

        const data = await res.json();

        setList(data.list);
        setPets(data.pets);
      })
      .catch(() => setMessage("Unable to load list."));
  }, [id, router]);

  async function updateList(changes: Partial<AdoptionList>) {
    const response = await fetch(`/api/lists/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(changes),
    });

    if (!response.ok) {
      setMessage("Unable to update list.");
      return;
    }

    setList(await response.json());
    setMessage("List updated!");
  }

  async function deleteList() {
    if (!window.confirm("Delete this adoption list?")) {
      return;
    }

    const response = await fetch(`/api/lists/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      router.push("/lists");
    } else {
      setMessage("Unable to delete list.");
    }
  }

  async function removeDog(pet: SavedPet) {
    const response = await fetch(
      `/api/lists/${id}/items/${pet.nkn_pet_id}`,
      {
        method: "DELETE",
      }
    );

    if (response.ok) {
      setPets((old) => old.filter((p) => p.id !== pet.id));
    } else {
      setMessage("Unable to remove dog.");
    }
  }

  async function copyShareLink() {
    if (!list?.is_shared) return;

    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/shared/${list.share_slug}`
      );

      setMessage("Share link copied!");
    } catch {
      setMessage("Unable to copy link.");
    }
  }

  if (!list) {
    return (
      <p className="page-container">
        {message || "Loading list..."}
      </p>
    );
  }

  return (
    <main className="page-container">
      <Link href="/lists" className="inline-block mb-5">
        ← Back to my lists
      </Link>

      <h1>{list.title}</h1>

      <p className="my-4">{list.description}</p>

      <section className="panel space-y-4 mb-8">
        <label>List title</label>

        <input
          value={list.title}
          onChange={(e) =>
            setList({
              ...list,
              title: e.target.value,
            })
          }
        />

        <label>Description</label>

        <textarea
          value={list.description || ""}
          onChange={(e) =>
            setList({
              ...list,
              description: e.target.value,
            })
          }
        />

        <button
          className="primary-button"
          onClick={() =>
            updateList({
              title: list.title,
              description: list.description,
            })
          }
        >
          Save changes
        </button>

        <div className="flex flex-wrap gap-3">
          <button
            className="secondary-button"
            onClick={() =>
              updateList({
                is_shared: !list.is_shared,
              })
            }
          >
            {list.is_shared
              ? "Disable sharing"
              : "Enable sharing"}
          </button>

          {list.is_shared && (
            <button
              className="secondary-button"
              onClick={copyShareLink}
            >
              Copy share link
            </button>
          )}

          <button
            className="red-button"
            onClick={deleteList}
          >
            Delete list
          </button>
        </div>

        <p role="status">{message}</p>
      </section>

      <div className="flex justify-between
                      flex-wrap gap-4 items-center mb-6">
        <h2>Dogs in this list</h2>

        <Link href="/dogs" className="primary-button">
          Find more dogs
        </Link>
      </div>

      {!pets.length && (
        <p>There are no currently available dogs in this list.</p>
      )}

      <div className="dog-grid">
        {pets.map((pet) => (
          <div key={pet.id}>
            <DogCard
              pet={savedToPet(pet)}
              showFavorite={false}
            />

            <button
              className="secondary-button w-full mt-3"
              onClick={() => removeDog(pet)}
            >
              Remove from list
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
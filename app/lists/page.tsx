"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heart, Plus } from "lucide-react";

import { AdoptionList } from "@/libs/types";

export default function ListsPage() {
  const router = useRouter();

  const [lists, setLists] = useState<AdoptionList[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/lists")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        if (!res.ok) throw new Error();

        setLists((await res.json()).lists);
      })
      .catch(() => setMessage("Unable to load lists."))
      .finally(() => setLoading(false));
  }, [router]);

  async function createList(e: FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch("/api/lists", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, description }),
      });

      if (!response.ok) {
        setMessage("Unable to create list.");
        return;
      }

      const list = await response.json();

      router.push(`/lists/${list.id}`);
    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-container">
      <h1>My adoption lists</h1>

      <p className="mt-3 mb-8">
        Find your family&apos;s perfect new addition together.
      </p>

      <form
        onSubmit={createList}
        className="panel max-w-2xl space-y-4 mb-10"
      >
        <h2>Create a new list</h2>

        <input
          required
          maxLength={100}
          placeholder="Christmas wishlist"
          aria-label="List title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Describe your adoption list..."
          aria-label="List description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button
          className="primary-button"
          disabled={saving}
        >
          <Plus size={18} />
          {saving ? "Creating..." : "Create list"}
        </button>
      </form>

      {loading && <p>Loading lists...</p>}

      <p role="status">{message}</p>

      {!loading && !lists.length && (
        <p>You have not created any adoption lists yet.</p>
      )}

      <div className="grid md:grid-cols-3 gap-5">
        {lists.map((list) => (
          <Link
            href={`/lists/${list.id}`}
            className="panel space-y-3"
            key={list.id}
          >
            <Heart size={40} color="#A62838" />

            <h2 className="text-xl">{list.title}</h2>

            <p>{list.description}</p>

            <p className="text-sm">
              {list.itemCount || 0} saved dogs
            </p>

            <p className="text-sm">
              {list.is_shared ? "Shareable" : "Private"}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
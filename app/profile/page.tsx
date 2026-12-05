"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { createClient } from "@/libs/supabase/client";
import { Profile } from "@/libs/types";

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [message, setMessage] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return;
        }

        if (!res.ok) throw new Error();

        const data: Profile = await res.json();

        setProfile(data);

        if (data.avatar_url) {
          const supabase = createClient();

          const result = supabase.storage
            .from("avatars")
            .getPublicUrl(data.avatar_url);

          setAvatarUrl(result.data.publicUrl);
        }
      })
      .catch(() => setMessage("Unable to load profile."));
  }, [router]);

  async function save(e: FormEvent) {
    e.preventDefault();

    if (!profile) return;

    setSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          display_name: profile.display_name,
          preferred_size: profile.preferred_size || null,
          preferred_age: profile.preferred_age || null,
          preferred_breed: profile.preferred_breed || null,
        }),
      });

      if (response.ok) {
        setProfile(await response.json());
        setMessage("Preferences saved!");
      } else {
        setMessage("Unable to save your profile.");
      }
    } catch {
      setMessage("Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadAvatar(file: File) {
    if (!profile) return;

    if (
      !["image/jpeg", "image/png", "image/webp"]
        .includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setMessage("Choose a JPG, PNG or WebP under 5 MB.");
      return;
    }

    const supabase = createClient();

    const extension = file.type.split("/")[1];

    const path =
      `${profile.id}/${crypto.randomUUID()}.${extension}`;

    const result = await supabase.storage
      .from("avatars")
      .upload(path, file, {
        contentType: file.type,
      });

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        avatar_url: path,
      }),
    });

    if (!response.ok) {
      await supabase.storage
        .from("avatars")
        .remove([path]);

      setMessage("Unable to update avatar.");
      return;
    }

    const previousPath = profile.avatar_url;

    setProfile(await response.json());

    const { data } = supabase.storage
      .from("avatars")
      .getPublicUrl(path);

    setAvatarUrl(data.publicUrl);

    if (previousPath) {
      await supabase.storage
        .from("avatars")
        .remove([previousPath]);
    }

    setMessage("Profile picture updated!");
  }

  if (!profile) {
    return (
      <p className="page-container">
        {message || "Loading your profile..."}
      </p>
    );
  }

  return (
    <main className="page-container">
      <h1>
        Welcome, {profile.display_name || "friend"}!
      </h1>

      <div className="flex flex-wrap gap-4 my-6">
        <Link href="/favorites" className="secondary-button">
          My favorites
        </Link>

        <Link href="/lists" className="secondary-button">
          My adoption lists
        </Link>
      </div>

      <div className="grid md:grid-cols-[280px_1fr] gap-6">
        <section className="panel space-y-4">
          <h2 className="text-xl">Profile picture</h2>

          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Your profile picture"
              className="w-32 h-32 rounded-full object-cover"
            />
          ) : (
            <div className="w-32 h-32 rounded-full
                            bg-[#E2EDE4] grid
                            place-items-center text-4xl">
              {profile.display_name?.charAt(0) || "K"}
            </div>
          )}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];

              if (file) uploadAvatar(file);
            }}
          />
        </section>

        <form
          onSubmit={save}
          className="panel space-y-5"
        >
          <h2>Your adoption preferences</h2>

          <label>Display name</label>

          <input
            required
            value={profile.display_name}
            onChange={(e) =>
              setProfile({
                ...profile,
                display_name: e.target.value,
              })
            }
          />

          <label>Preferred breed</label>

          <input
            placeholder="Any breed"
            value={profile.preferred_breed || ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                preferred_breed: e.target.value,
              })
            }
          />

          <label>Preferred size</label>

          <select
            value={profile.preferred_size || ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                preferred_size: e.target.value,
              })
            }
          >
            <option value="">Any size</option>

            {["small", "medium", "large", "xlarge"].map(
              (size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              )
            )}
          </select>

          <label>Preferred age</label>

          <select
            value={profile.preferred_age || ""}
            onChange={(e) =>
              setProfile({
                ...profile,
                preferred_age: e.target.value,
              })
            }
          >
            <option value="">Any age</option>

            {["baby", "young", "adult", "senior"].map(
              (age) => (
                <option key={age} value={age}>
                  {age}
                </option>
              )
            )}
          </select>

          <button
            className="primary-button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save preferences"}
          </button>

          <p role="status">{message}</p>

          <Link
            href="/dogs"
            className="secondary-button"
          >
            Explore matching dogs
          </Link>
        </form>
      </div>
    </main>
  );
}
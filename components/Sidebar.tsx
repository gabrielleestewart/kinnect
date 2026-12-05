"use client";

import { AGE_RANGE_LABELS, AgeBucket } from "@/libs/description-facts";
import { useState, useEffect } from "react";
import { X } from "lucide-react";

export type Filters = Record<string, string>;

const fields = [
  {
    key: "size",
    label: "Size",
    options: ["small", "medium", "large", "xlarge"],
  },
  {
    key: "age",
    label: "Age range",
    options: ["baby", "young", "adult", "senior"],
  },
  {
    key: "sex",
    label: "Sex",
    options: ["male", "female"],
  },
  {
    key: "goodWith",
    label: "Good with",
    options: ["kids", "dogs", "cats"],
  },
];

export default function FilterSidebar({
  filters,
  onApply,
  onClose,
}: {
  filters: Filters;
  onApply: (filters: Filters) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(filters);
  const [breeds, setBreeds] = useState<string[]>([]);

useEffect(() => {
  fetch("/api/breeds?species=dog")
    .then((res) => res.json())
    .then((data) => {
      const breedNames = (data.breeds || []).map(
        (item: { breed: string; listed: number }) =>
          item.breed
      );

      setBreeds(breedNames);
    })
    .catch(console.error);
}, []);
  function update(key: string, value: string) {
    setDraft((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  return (
    <div className="fixed inset-0 z-50">
      <button
        aria-label="Close filters"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Filter your search"
        className="relative bg-[#FFF8EE] w-full
                   max-w-sm h-full flex flex-col shadow-xl"
      >
        <div className="flex items-center
                        justify-between p-6 border-b">
          <h2 className="text-2xl">Filter your search</h2>

          <button onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 space-y-6">
          <div>
            <label>ZIP code</label>
            <input
              value={draft.zip || ""}
              onChange={(e) => update("zip", e.target.value)}
              placeholder="27516"
            />
          </div>

          <div>
            <label>Distance</label>
            <select
              value={draft.radius || "50"}
              onChange={(e) =>
                update("radius", e.target.value)
              }
            >
              {[10, 25, 50, 100, 250].map((radius) => (
                <option key={radius} value={radius}>
                  {radius} miles
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>State</label>
            <input
              placeholder="NC"
              maxLength={2}
              value={draft.state || ""}
              onChange={(e) =>
                update("state", e.target.value.toUpperCase())
              }
            />
          </div>

          <div>
            <label>Breed</label>
            <input
              list="dog-breeds"
              placeholder="Any breed"
              value={draft.breed || ""}
              onChange={(e) => update("breed", e.target.value)}
            />

            <datalist id="dog-breeds">
              {breeds.map((breed) => (
                <option key={breed} value={breed} />
              ))}
            </datalist>
          </div>

          {fields.map((field) => (
            <div key={field.key}>
              <label>{field.label}</label>

              <select
                className="capitalize"
                value={draft[field.key] || ""}
                onChange={(e) =>
                  update(field.key, e.target.value)
                }
              >
                <option value="">Any</option>

                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {field.key === "age"
                      ? AGE_RANGE_LABELS[option as AgeBucket]
                      : option}
                  </option>
                ))}
              </select>

              {field.key === "age" && (
                <>
                  <p className="text-sm mt-1">
                    Includes ages estimated from descriptions (~).
                  </p>
                  <label className="flex items-center gap-3 mt-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.ageUnknown === "true"}
                      disabled={!draft.age}
                      onChange={(e) =>
                        update(
                          "ageUnknown",
                          e.target.checked ? "true" : ""
                        )
                      }
                    />
                    Also show dogs with no age listed
                  </label>
                </>
              )}
            </div>
          ))}

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={draft.fixed === "true"}
              onChange={(e) =>
                update(
                  "fixed",
                  e.target.checked ? "true" : ""
                )
              }
            />
            Spayed or neutered
          </label>
        </div>

        <div className="p-6 border-t space-y-3">
          <button
            className="red-button w-full"
            onClick={() => onApply(draft)}
          >
            Show dogs
          </button>

          <button
            className="secondary-button w-full"
            onClick={() => setDraft({})}
          >
            Clear filters
          </button>
        </div>
      </aside>
    </div>
  );
}
"use client";

import { useState, FormEvent } from "react";
import { MapPin, Building2, Phone, ExternalLink } from "lucide-react";

import { Shelter } from "@/libs/types";

export default function SheltersPage() {
  const [zip, setZip] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [limit, setLimit] = useState("20");

  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  async function search(e: FormEvent) {
    e.preventDefault();

    setLoading(true);
    setSearched(true);
    setError("");

    const params = new URLSearchParams({ limit });

    if (zip) {
      params.set("zip", zip);
      params.set("radius", "50");
    } else if (state) {
      params.set("state", state);

      if (city) {
        params.set("city", city);
      }
    }

    if (!zip && !state) {
      setError("Enter a ZIP code or state.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/shelters?${params}`);

      if (!response.ok) throw new Error();

      const data = await response.json();

      setShelters(data.shelters || []);
    } catch {
      setError("Unable to load shelters.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <section className="bg-[#E2EDE4]
                          text-center py-14 px-5">
        <p className="text-[#A62838] font-semibold tracking-[0.15em] text-lg md:text-xl mb-4">
          SUPPORT YOUR LOCAL RESCUES
        </p>

        <h1>Find a no-kill shelter</h1>

        <p className="mt-4 text-xl md:text-2xl">
          Discover shelters and rescue organizations near you.
        </p>
      </section>

      <section className="page-container">
        <form
          onSubmit={search}
          className="panel grid md:grid-cols-3 gap-4 mb-10"
        >
          <input
            className="hero-field"
            placeholder="ZIP code"
            aria-label="ZIP code"
            pattern="[0-9]{5}"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
          />

          <input
            className="hero-field"
            placeholder="State, e.g. NC"
            aria-label="State"
            maxLength={2}
            value={state}
            onChange={(e) =>
              setState(e.target.value.toUpperCase())
            }
          />

          <input
            className="hero-field"
            placeholder="City"
            aria-label="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <select
            className="adoption-select"
            aria-label="Number of results"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
          >
            <option value="10">Show 10 results</option>
            <option value="20">Show 20 results</option>
            <option value="50">Show 50 results</option>
          </select>

          <button
            className="primary-button text-xl py-4"
            disabled={loading}
          >
            {loading ? "Searching..." : "Find shelters"}
          </button>
        </form>

        {loading && <p className="text-lg">Searching for shelters...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && searched &&
          !error && !shelters.length && (
            <p>No shelters found for this search.</p>
          )}

        <div className="grid md:grid-cols-2
                        lg:grid-cols-3 gap-5">
          {!loading && !error &&
            shelters.map((shelter) => (
              <article
                key={shelter.id}
                className="panel space-y-4 text-lg"
              >
                <Building2 size={36} color="#174D36" />

                <h2 className="text-xl leading-snug">
                  {shelter.name}
                </h2>

                <p className="flex items-center gap-2">
                  <MapPin size={16} />

                  {[shelter.city, shelter.state]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                {shelter.rating != null && (
                  <p>
                    Rating: {shelter.rating}

                    {shelter.reviewCount != null &&
                      ` (${shelter.reviewCount} reviews)`}
                  </p>
                )}

                {shelter.distanceMiles != null && (
                  <p>
                    {Number(shelter.distanceMiles).toFixed(1)}
                    {" "}miles away
                  </p>
                )}

                {shelter.phone && (
                  <p className="flex items-center gap-2">
                    <Phone size={16} />
                    {shelter.phone}
                  </p>
                )}

                {shelter.hours && (
                  <p>Hours: {shelter.hours}</p>
                )}

                {shelter.howToAdopt && (
                  <p>{shelter.howToAdopt}</p>
                )}

                <a
                  href={shelter.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="primary-button text-lg py-4 w-full"
                >
                  View shelter
                </a>

                {shelter.website && (
                  <a
                    href={shelter.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="secondary-button text-lg py-4 w-full gap-2"
                  >
                    Official website
                    <ExternalLink size={20} />
                  </a>
                )}

              </article>
            ))}
        </div>
      </section>
    </main>
  );
}
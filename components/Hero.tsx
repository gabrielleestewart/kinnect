"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Snowflake } from "lucide-react";

export default function Hero() {
  const router = useRouter();

  const [zip, setZip] = useState("");
  const [size, setSize] = useState("");

  function search(e: FormEvent) {
    e.preventDefault();

    const params = new URLSearchParams();

    if (zip) params.set("zip", zip);
    if (zip) params.set("radius", "50");
    if (size) params.set("size", size);

    router.push(`/dogs?${params.toString()}`);
  }

  return (
    <section className="bg-[#E2EDE4] px-[7%] py-16
                        grid md:grid-cols-2 gap-12 items-center">

      <div className="max-w-xl">
        <p className="text-[#A62838] font-semibold
                      tracking-[0.15em] text-lg md:text-xl mb-5">
          BRING THEM HOME FOR THE HOLIDAYS
        </p>

        <h1 className="text-[#174D36] text-5xl
                       md:text-7xl mb-5">
          Their Christmas wish is a home.
        </h1>

        <p className="text-2xl leading-9 mb-8">
          Find your new best friend and give a dog
          the gift of a loving forever home.
        </p>

        <form onSubmit={search} className="space-y-4">
          <input
            className="hero-field"
            placeholder="Enter ZIP code"
            aria-label="ZIP code"
            pattern="[0-9]{5}"
            value={zip}
            onChange={(e) => setZip(e.target.value)}
          />

          <select
            className="adoption-select w-full"
            aria-label="Dog size"
            value={size}
            onChange={(e) => setSize(e.target.value)}
          >
            <option value="">Any dog size</option>
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="xlarge">Extra large</option>
          </select>

          <button className="red-button w-full text-xl py-5">
            <Search size={24} />
            Find my new best friend
          </button>
        </form>
      </div>

      <div className="relative">
        <div className="bg-[#174D36] rounded-[32px] p-4
                        max-w-md mx-auto rotate-2">

          <div className="aspect-[4/5] overflow-hidden rounded-[24px]">
            <img
              src="/christmas_dog.jpg"
              alt="Dog celebrating the holiday season"
              className="w-full h-full object-cover
                         scale-[1.4] origin-[40%_18%]"
            />
          </div>

          <div className="text-white p-4">
            <h2>All they want is love.</h2>
            <p>Make room for a new family member.</p>
          </div>
        </div>

        <Snowflake
          className="absolute -top-5 right-5 text-[#D4AA58]"
          size={60}
        />
      </div>
    </section>
  );
}
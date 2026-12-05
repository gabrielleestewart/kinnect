import Link from "next/link";
import { PawPrint, Heart, Snowflake } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer bg-[#174D36] text-white">
      <div className="px-[5%] py-14 grid gap-10
                      md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <div className="flex items-center gap-3">
            <PawPrint size={34} className="text-[#D4AA58]" />
            <span className="font-serif font-bold text-4xl">
              kinnect.
            </span>
          </div>

          <p className="mt-4 text-lg">
            Connecting paws to forever homes.
          </p>

          <p className="mt-3 flex items-center gap-2 text-sm
                        text-[#E2EDE4]">
            <Snowflake size={16} className="text-[#D4AA58]" />
            Give the gift of a home this holiday season
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <p className="footer-heading">Explore</p>
          <Link href="/dogs" className="footer-link">
            Find a dog
          </Link>
          <Link href="/shelters" className="footer-link">
            Find a shelter
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <p className="footer-heading">Your account</p>
          <Link href="/signup" className="footer-link">
            Join Kinnect
          </Link>
          <Link href="/favorites" className="footer-link">
            Favorites
          </Link>
          <Link href="/lists" className="footer-link">
            My lists
          </Link>
        </div>

        <div>
          <p className="footer-heading">Our listings</p>

          <p>
            Adoption listings are provided by{" "}
            <a
              href="https://www.nokillnetwork.org/"
              className="underline hover:text-[#D4AA58]"
              target="_blank"
              rel="noopener noreferrer"
            >
              The nØkill Network
            </a>
            .
          </p>
        </div>
      </div>

      <div className="border-t border-white/15 px-[5%] py-5
                      flex flex-wrap items-center justify-between
                      gap-3 text-sm text-[#E2EDE4]">
        <p>A COMP 426 student project.</p>

        <p className="flex items-center gap-2">
          Made with
          <Heart size={16} className="text-[#D4AA58]"
                 fill="#D4AA58" />
          for every dog waiting at home
        </p>
      </div>
    </footer>
  );
}

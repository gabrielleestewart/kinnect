import Link from "next/link";
import { PawPrint, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer bg-[#174D36] text-white">
      <div className="px-[5%] py-14 grid gap-12 items-start
                      md:grid-cols-[1.5fr_1fr_1fr_1.5fr]
                      text-lg">
        <div>
          <div className="flex items-center gap-3">
            <PawPrint size={36} className="text-[#D4AA58]" />
            <span className="font-serif font-bold text-4xl">
              kinnect.
            </span>
          </div>

          <p className="mt-4 text-xl">
            Connecting paws to forever homes.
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

        <div className="flex flex-col gap-3">
          <p className="footer-heading">Our listings</p>
          <p>
            Every dog on Kinnect is listed by The nØkill Network,
            a network of no-kill shelters and rescues.
          </p>
          <a
            href="https://www.nokillnetwork.org/"
            className="footer-link underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit The nØkill Network
          </a>
        </div>
      </div>

      <div className="border-t border-white/15 px-[5%] py-6
                      flex flex-wrap items-center justify-between
                      gap-3 text-base text-[#E2EDE4]">
        <p>
          A COMP 426 final project by Gabrielle Stewart and
          Kennedy Cameron.
        </p>

        <p className="flex items-center gap-2">
          Made with
          <Heart size={18} className="text-[#D4AA58]"
                 fill="#D4AA58" />
          for every dog
        </p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { PawPrint } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#174D36] text-white px-[5%] py-10">
      <div className="flex flex-wrap justify-between gap-8">
        <div>
          <div className="flex items-center gap-2">
            <PawPrint />
            <h2>kinnect.</h2>
          </div>

          <p>Connecting paws to forever homes.</p>
        </div>

        <div className="flex flex-col gap-3">
          <Link href="/dogs">Find a dog</Link>
          <Link href="/shelters">Find a shelter</Link>
          <Link href="/signup">Join Kinnect</Link>
        </div>

        <div className="max-w-sm">
          <p>
            Adoption listings are provided by{" "}
            <a
              href="https://www.nokillnetwork.org/"
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              The nØkill Network
            </a>
            .
          </p>

          <p className="text-sm mt-3">
            A COMP 426 student project.
          </p>
        </div>
      </div>
    </footer>
  );
}
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  PawPrint,
  Heart,
  User,
  Snowflake,
} from "lucide-react";

import { createClient } from "@/libs/supabase/client";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setSignedIn(Boolean(data.user));
    });

    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSignedIn(Boolean(session?.user));
      }
    );

    return () => data.subscription.unsubscribe();
  }, []);

  async function logout() {
    const supabase = createClient();

    await supabase.auth.signOut();

    router.push("/");
    router.refresh();
  }

  function navClass(href: string) {
    return pathname.startsWith(href)
      ? "nav-link nav-link-active"
      : "nav-link";
  }

  return (
    <header>
      <div className="bg-[#A62838] text-white py-3 px-3
                      flex justify-center items-center gap-3
                      text-center text-lg md:text-xl font-medium">
        <Snowflake size={24} className="text-[#D4AA58] shrink-0" />
        <span>Give the gift of a forever home this holiday season</span>
        <Snowflake size={24} className="text-[#D4AA58] shrink-0" />
      </div>

      <nav className="bg-[#174D36] text-white
                      px-[5%] py-5 flex flex-col md:flex-row
                      items-center justify-center md:justify-between
                      gap-5 text-center">

        <Link href="/" className="logo-link flex items-center gap-2">
          <PawPrint size={35} className="logo-paw" />
          <span className="font-serif font-bold text-4xl">
            kinnect.
          </span>
        </Link>

        <div className="flex items-center justify-center flex-wrap gap-x-10 gap-y-3 text-xl">
          <Link href="/dogs" className={navClass("/dogs")}>
            Find a dog
          </Link>
          <Link href="/shelters" className={navClass("/shelters")}>
            Find a shelter
          </Link>

          {signedIn && (
            <Link href="/lists" className={navClass("/lists")}>
              My lists
            </Link>
          )}
        </div>

        <div className="flex items-center justify-center gap-5 text-xl">
          {signedIn ? (
            <>
              <Link href="/favorites" aria-label="Favorites" className="nav-icon">
                <Heart />
              </Link>

              <Link href="/profile" aria-label="Profile" className="nav-icon">
                <User />
              </Link>

              <button onClick={logout} className="nav-link">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">
                Sign in
              </Link>
              <Link
                href="/signup"
                className="signup-pill bg-[#FFF8EE] text-[#174D36]
                           rounded-full px-6 py-3 font-semibold text-xl"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
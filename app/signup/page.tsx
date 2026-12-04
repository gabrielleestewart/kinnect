"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/libs/supabase/client";
import { PawPrint } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function signup(e: FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name,
        },
      },
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (!data.session) {
      setMessage("Check your email to confirm your account.");
      return;
    }

    router.push("/profile");
    router.refresh();
  }

  return (
    <main className="auth-wrapper">
      <form onSubmit={signup} className="auth-card">
        <PawPrint size={40} color="#174D36" />

        <h1>Join the Kinnect family</h1>

        <p>Find a forever friend this holiday season.</p>

        <label>Display name</label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label>Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Password</label>
        <input
          type="password"
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="primary-button" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>

        {message && <p role="alert">{message}</p>}

        <p>
          Already have an account?{" "}
          <Link href="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
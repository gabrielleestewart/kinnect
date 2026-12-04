"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/libs/supabase/client";
import { PawPrint } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e: FormEvent) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const supabase = createClient();

    const result = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    router.push("/profile");
    router.refresh();
  }

  return (
    <main className="auth-wrapper">
      <form onSubmit={login} className="auth-card">
        <PawPrint size={40} color="#174D36" />

        <h1>Welcome back!</h1>

        <p>Your next best friend is waiting.</p>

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
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="primary-button" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>

        {error && <p role="alert">{error}</p>}

        <p>
          New to Kinnect?{" "}
          <Link href="/signup">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
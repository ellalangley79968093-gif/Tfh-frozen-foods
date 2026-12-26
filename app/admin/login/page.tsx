"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("tfhfrozenfood@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      setError("The website connection is not configured yet. Please try again later.");
      setBusy(false);
      return;
    }
    const supabase = createBrowserClient(url, key);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError("Unable to sign in. Check your email and password, and make sure you have accepted the invitation.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f3f7fa" }}>
      <form onSubmit={signIn} style={{ width: "100%", maxWidth: 420, background: "#fff", padding: 32, borderRadius: 18, boxShadow: "0 18px 60px #102b4518" }}>
        <a href="/" style={{ color: "#153b59", fontWeight: 800, textDecoration: "none", letterSpacing: 1 }}>TFH · FROZEN FOOD</a>
        <p style={{ color: "#668096", fontSize: 12, letterSpacing: 2, fontWeight: 700, marginTop: 30 }}>SECURE ADMIN AREA</p>
        <h1 style={{ color: "#142f46", fontSize: 30, margin: "8px 0" }}>Welcome back</h1>
        <p style={{ color: "#607587", marginBottom: 26 }}>Sign in to manage products and customer orders.</p>
        <label style={{ display: "block", color: "#28465d", fontWeight: 600, marginBottom: 7 }}>Email address</label>
        <input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="username" style={{ width: "100%", boxSizing: "border-box", padding: 13, border: "1px solid #d7e1e8", borderRadius: 9, marginBottom: 18 }} />
        <label style={{ display: "block", color: "#28465d", fontWeight: 600, marginBottom: 7 }}>Password</label>
        <input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password" style={{ width: "100%", boxSizing: "border-box", padding: 13, border: "1px solid #d7e1e8", borderRadius: 9, marginBottom: 20 }} />
        {error && <p role="alert" style={{ color: "#b42318", fontSize: 14 }}>{error}</p>}
        <button disabled={busy} type="submit" style={{ width: "100%", padding: 14, border: 0, borderRadius: 9, background: "#173e5c", color: "#fff", fontWeight: 700, cursor: "pointer" }}>{busy ? "Signing in…" : "Sign in securely"}</button>
        <p style={{ color: "#7b8d9a", fontSize: 12, lineHeight: 1.6, marginTop: 20 }}>Administrator access is restricted to approved TFH accounts.</p>
      </form>
    </main>
  );
}

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { axiosInstance } from "@/helpers/axios";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setMessage(""); setIsError(false);
    try {
      const { data } = await axiosInstance.post("/api/v1/user/signup", { username, email, password });
      const accountUsername = data?.data?.username;
      if (!accountUsername) throw new Error("The server did not return the account username.");
      localStorage.setItem("synvoraith_username", accountUsername);
      localStorage.setItem("synvoraith_username", username);
      router.push("/workspace");
    } catch (error: any) {
      setIsError(true);
      setMessage(error?.response?.data?.message || error?.message || "Unable to create your account. Please try again.");
    } finally { setLoading(false); }
  }

  return (
    <main className="auth-shell">
      <aside className="auth-aside">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link>
        <div className="auth-aside-copy"><div className="eyebrow">START BUILDING</div><h1>Turn connected steps into powerful workflows.</h1><p>Create your account and start designing automations with visual nodes, AI, and connected tools.</p></div>
        <div className="auth-aside-foot">SYNVORAITH WORKFLOW AUTOMATION</div>
      </aside>
      <section className="auth-main"><div className="auth-card">
        <div className="eyebrow">CREATE YOUR ACCOUNT</div><h2>Get started</h2><p className="auth-subtitle">Set up your Synvoraith account to access the workflow builder.</p>
        <form className="auth-form" onSubmit={handleSignup}>
          <label className="form-field">Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Choose a username" required minLength={3} /></label>
          <label className="form-field">Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></label>
          <label className="form-field">Password<input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password" required minLength={8} /></label>
          {message && <div className={"auth-message " + (isError ? "error" : "")} role="status">{message}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Creating account…" : "Create account →"}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link href="/signin">Sign in</Link></p><p className="auth-switch"><Link href="/">← Back to home</Link></p>
      </div></section>
    </main>
  );
}

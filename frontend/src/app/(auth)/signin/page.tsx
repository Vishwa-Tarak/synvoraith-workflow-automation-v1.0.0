"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { axiosInstance } from "@/helpers/axios";

export default function SigninPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleDemoAccess() {\n    setLoading(true); setMessage(""); setIsError(false);\n    try {\n      const { data } = await axiosInstance.post("/api/v1/user/demo");\n      const username = data?.data?.username;\n      if (!username) throw new Error("The server did not return the demo username.");\n      localStorage.setItem("synvoraith_username", username);\n      router.push("/workspace");\n    } catch (error: any) {\n      setIsError(true);\n      setMessage(error?.response?.data?.message || error?.message || "Demo access is not configured.");\n    } finally { setLoading(false); }\n  }\n\n  async function handleSignin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setMessage(""); setIsError(false);
    try {
      const { data } = await axiosInstance.post("/api/v1/user/signin", { identifier, password });
      const username = data?.data?.username;
      if (!username) throw new Error("The server did not return the account username.");
      localStorage.setItem("synvoraith_username", username);
      router.push("/workspace");
    } catch (error: any) {
      setIsError(true);
      setMessage(error?.response?.data?.message || error?.message || "Unable to sign in. Check your details and try again.");
    } finally { setLoading(false); }
  }

  return (
    <main className="auth-shell">
      <aside className="auth-aside">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link>
        <div className="auth-aside-copy"><div className="eyebrow">YOUR AUTOMATION WORKSPACE</div><h1>Make every workflow count.</h1><p>Bring triggers, actions, AI agents, and tools together in one visual workspace.</p></div>
        <div className="auth-aside-foot">SYNVORAITH WORKFLOW AUTOMATION</div>
      </aside>
      <section className="auth-main"><div className="auth-card">
        <div className="eyebrow">WELCOME BACK</div><h2>Sign in</h2><p className="auth-subtitle">Enter your account details to continue to your workspace.</p>
        <form className="auth-form" onSubmit={handleSignin}>
          <label className="form-field">Username or email<input autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Enter username or email" required /></label>
          <label className="form-field">Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required /></label>
          {message && <div className={"auth-message " + (isError ? "error" : "")} role="status">{message}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in to workspace →"}</button>
        </form>\n        <div className="auth-divider">OR</div>\n        <button className="auth-submit auth-demo-button" type="button" onClick={handleDemoAccess} disabled={loading}>{loading ? "Opening demo…" : "Continue with demo workspace →"}</button>
        <p className="auth-switch">New to Synvoraith? <Link href="/signup">Create an account</Link></p><p className="auth-switch"><Link href="/">← Back to home</Link></p>
      </div></section>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { axiosInstance } from "@/helpers/axios";

export default function DemoPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Preparing your demo workspace…");

  useEffect(() => {
    let active = true;
    async function startDemo() {
      try {
        const { data } = await axiosInstance.post("/api/v1/user/demo");
        const username = data?.data?.username;
        if (!username) throw new Error("The server did not return a demo workspace.");
        localStorage.setItem("synvoraith_username", username);
        if (active) router.replace("/workspace");
      } catch (error: any) {
        if (active) setMessage(error?.response?.data?.message || error?.message || "Unable to open the demo workspace.");
      }
    }
    startDemo();
    return () => { active = false; };
  }, [router]);

  return (
    <main className="auth-shell">
      <section className="auth-main">
        <div className="auth-card">
          <div className="eyebrow">SYNVORAITH DEMO</div>
          <h2>Opening your demo</h2>
          <p className="auth-subtitle" role="status">{message}</p>
          {message !== "Preparing your demo workspace…" && (
            <p className="auth-switch"><Link href="/">← Back to home</Link></p>
          )}
        </div>
      </section>
    </main>
  );
}

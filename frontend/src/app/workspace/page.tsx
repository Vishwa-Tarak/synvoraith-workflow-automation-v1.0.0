"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { axiosInstance } from "@/helpers/axios";

type WorkflowItem = { _id: string; name: string; slug: string; active?: boolean; updatedAt?: string };

export default function WorkspacePage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");

  const loadWorkflows = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const { data } = await axiosInstance.get("/api/v1/workflow");
      setWorkflows(Array.isArray(data?.data) ? data.data : []);
    } catch (error: any) {
      setMessage(error?.response?.data?.message || "Could not load workflows. Please sign in again if your session has expired.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadWorkflows(); }, [loadWorkflows]);

  function openWorkflow(slug: string) {
    const username = localStorage.getItem("synvoraith_username");
    if (!username) { setMessage("Your account name is unavailable. Please sign in again."); return; }
    router.push(`/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`);
  }

  async function createWorkflow() {
    setCreating(true); setMessage("");
    try {
      const { data } = await axiosInstance.post("/api/v1/workflow");
      const slug = data?.data?.slug;
      if (!slug) throw new Error("The server did not return a workflow address.");
      openWorkflow(slug);
      await loadWorkflows();
    } catch (error: any) {
      setMessage(error?.response?.data?.message || error?.message || "Could not create workflow.");
      await loadWorkflows();
    } finally { setCreating(false); }
  }

  return (
    <main className="site-shell workspace-shell">
      <header className="topbar">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link>
        <nav className="topnav"><span>Workspace</span><Link href="/agents">AI Agents</Link><Link href="/">Home</Link></nav>
      </header>
      <section className="workspace-section">
        <div className="section-heading"><div><div className="eyebrow">YOUR ACCOUNT</div><h1>Your workflows</h1></div><button className="primary-button" type="button" onClick={createWorkflow} disabled={creating}>{creating ? "Creating…" : "+ New workflow"}</button></div>
        <p className="hero-description">Create, open, and manage your visual automations.</p>
        {message && <p className="auth-message error" role="status">{message}</p>}
        {loading ? <p className="workspace-empty">Loading your workflows…</p> : workflows.length ? (
          <div className="capability-grid">{workflows.map((item) => <button className="capability-card workspace-workflow-card" key={item._id} type="button" onClick={() => setMessage("Saved workflow restoration is not connected yet. Your existing workflow data is preserved; avoid editing this item until loading support is completed.")}><span className="capability-number">{item.active ? "ACTIVE" : "DRAFT"}</span><h3>{item.name}</h3><p>Updated {item.updatedAt ? new Date(item.updatedAt).toLocaleString() : "—"}</p><span className="workspace-open">Saved workflow · restore support pending</span></button>)}</div>
        ) : <div className="workspace-empty"><h2>No workflows yet</h2><p>Create your first workflow to open the visual editor.</p><button className="primary-button" onClick={createWorkflow} disabled={creating}>{creating ? "Creating…" : "Create first workflow →"}</button></div>}
      </section>
      <footer className="site-footer"><span>Synvoraith Workflow Automation</span><span>Visual workflows. Connected intelligence.</span></footer>
    </main>
  );
}

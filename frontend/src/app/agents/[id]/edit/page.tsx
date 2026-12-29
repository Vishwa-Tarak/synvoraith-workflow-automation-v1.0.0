"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { axiosInstance } from "@/helpers/axios";

export default function EditAgentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(`/api/v1/agents/${id}`);
      const agent = data?.data;
      if (!agent) throw new Error("Agent not found.");
      setName(agent.name || "");
      setDescription(agent.description || "");
      setSystemPrompt(agent.systemPrompt || "");
      setModel(agent.model || "gpt-4o-mini");
      setSkills(Array.isArray(agent.skills) ? agent.skills.join(", ") : "");
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Could not load this agent.");
    } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      await axiosInstance.put(`/api/v1/agents/${id}`, {
        name, description, systemPrompt, model,
        skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      });
      router.push(`/agents/${id}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not save agent changes.");
    } finally { setSaving(false); }
  }

  return (
    <main className="site-shell agents-shell">
      <header className="topbar"><Link className="brand" href="/agents"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link><nav className="topnav"><Link href="/agents">Agent library</Link><Link href="/workspace">Workspace</Link></nav></header>
      <section className="agent-builder-section">
        <div className="eyebrow">AGENT STUDIO / CONFIGURATION</div><h1>Edit agent</h1><p className="agent-builder-intro">Update the assistant's identity, instructions, model, and skills.</p>
        {loading ? <div className="workspace-empty">Loading agent settings…</div> : (
          <form className="agent-form-panel agent-edit-form" onSubmit={save}>
            <label className="agent-field">Agent name<input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="agent-field">Description<textarea rows={3} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
            <label className="agent-field">System instructions<textarea required rows={10} maxLength={12000} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} /></label>
            <label className="agent-field">AI model<select value={model} onChange={(e) => setModel(e.target.value)}><option value="gpt-4o-mini">GPT-4o mini</option><option value="gpt-4o">GPT-4o</option><option value="gpt-4.1-mini">GPT-4.1 mini</option></select></label>
            <label className="agent-field">Skills (comma separated)<input value={skills} onChange={(e) => setSkills(e.target.value)} /></label>
            {error && <p className="auth-message error" role="alert">{error}</p>}
            <div className="agent-form-actions"><Link className="secondary-button" href={`/agents/${id}`}>Cancel</Link><button className="primary-button" type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes →"}</button></div>
          </form>
        )}
      </section>
    </main>
  );
}

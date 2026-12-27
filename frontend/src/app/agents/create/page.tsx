"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ReactFlow, Background, Controls, type Edge, type Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { axiosInstance } from "@/helpers/axios";

const initialNodes: Node[] = [
  { id: "input", position: { x: 0, y: 70 }, data: { label: "User input" }, style: { border: "1px solid #cbd5e1", borderRadius: 12, padding: 14, background: "#fff", width: 150, fontWeight: 700 } },
  { id: "agent", position: { x: 230, y: 70 }, data: { label: "AI agent" }, style: { border: "1px solid #a5b4fc", borderRadius: 12, padding: 14, background: "#eef2ff", width: 150, fontWeight: 700 } },
  { id: "output", position: { x: 460, y: 70 }, data: { label: "Assistant response" }, style: { border: "1px solid #99f6e4", borderRadius: 12, padding: 14, background: "#f0fdfa", width: 150, fontWeight: 700 } },
];
const initialEdges: Edge[] = [
  { id: "e1", source: "input", target: "agent", animated: true },
  { id: "e2", source: "agent", target: "output", animated: true },
];

export default function CreateAgentPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("You are a helpful AI assistant. Be accurate, clear, and ask clarifying questions when needed.");
  const [model, setModel] = useState("gpt-4o-mini");
  const [skills, setSkills] = useState("Reasoning, Summarization");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function createAgent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError("");
    try {
      const { data } = await axiosInstance.post("/api/v1/agents", {
        name, description, systemPrompt, model, capability: "chat",
        skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
      });
      const id = data?.data?._id;
      if (!id) throw new Error("The server did not return the new agent ID.");
      router.push(`/agents/${id}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Could not create the agent.");
    } finally { setSaving(false); }
  }

  return (
    <main className="site-shell agents-shell">
      <header className="topbar"><Link className="brand" href="/agents"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link><nav className="topnav"><Link href="/agents">Agent library</Link><Link href="/workspace">Workspace</Link></nav></header>
      <section className="agent-builder-section">
        <div className="eyebrow">AGENT STUDIO / NEW ASSISTANT</div><h1>Build an AI agent</h1><p className="agent-builder-intro">Define its role and instructions. The canvas previews how a conversation moves through your assistant.</p>
        <div className="agent-builder-grid">
          <form className="agent-form-panel" onSubmit={createAgent}>
            <label className="agent-field">Agent name<input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Customer Support Assistant" /></label>
            <label className="agent-field">Description<textarea maxLength={500} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What should this assistant help with?" /></label>
            <label className="agent-field">System instructions<textarea required rows={8} maxLength={12000} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} /></label>
            <label className="agent-field">AI model<select value={model} onChange={(e) => setModel(e.target.value)}><option value="gpt-4o-mini">GPT-4o mini</option><option value="gpt-4o">GPT-4o</option><option value="gpt-4.1-mini">GPT-4.1 mini</option></select></label>
            <label className="agent-field">Skills (comma separated)<input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Research, Writing, Analysis" /></label>
            {error && <p className="auth-message error" role="alert">{error}</p>}
            <div className="agent-form-actions"><Link className="secondary-button" href="/agents">Cancel</Link><button className="primary-button" type="submit" disabled={saving}>{saving ? "Creating…" : "Create agent →"}</button></div>
          </form>
          <div className="agent-canvas-panel"><div className="agent-canvas-heading"><div><strong>Conversation flow</strong><span>Visual overview</span></div><span className="agent-canvas-status">DRAFT</span></div><div className="agent-flow-canvas"><ReactFlow nodes={initialNodes} edges={initialEdges} fitView nodesDraggable nodesConnectable={false} elementsSelectable={false}><Background color="#dbe2ea" gap={18} /><Controls /></ReactFlow></div><p className="agent-canvas-caption">This first version saves the agent instructions and model selection. Connecting workflow nodes and additional tool execution will be added as the next integration stage.</p></div>
        </div>
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { axiosInstance } from "@/helpers/axios";

type AgentItem = {
  _id: string;
  name: string;
  description?: string;
  capability?: string;
  model?: string;
  skills?: string[];
  updatedAt?: string;
};

const templates = [
  { name: "Customer Support Assistant", description: "Answer customer questions with a helpful, consistent support persona.", systemPrompt: "You are a friendly customer support assistant. Ask clarifying questions when needed, be concise, and never invent company policies.", skills: ["Customer support", "Knowledge retrieval"] },
  { name: "Research Analyst", description: "Break down a topic, compare evidence, and produce structured research briefs.", systemPrompt: "You are a careful research analyst. Separate verified facts from assumptions, explain uncertainty, and organize findings into clear sections.", skills: ["Research", "Analysis", "Summarization"] },
  { name: "Marketing Strategist", description: "Develop campaign concepts, audience ideas, and practical marketing plans.", systemPrompt: "You are a practical marketing strategist. Ask about the product, audience, goals, and budget before making specific recommendations.", skills: ["Marketing", "Content planning"] },
];

export default function AgentsLibraryPage() {
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAgents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await axiosInstance.get("/api/v1/agents");
      setAgents(Array.isArray(data?.data) ? data.data : []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not load your agents. Please sign in again if your session has expired.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadAgents(); }, [loadAgents]);

  async function useTemplate(template: typeof templates[number]) {
    try {
      const { data } = await axiosInstance.post("/api/v1/agents", { ...template, capability: "chat", model: "gpt-4o-mini" });
      const id = data?.data?._id;
      if (id) window.location.href = `/agents/${id}`;
      else setError("The agent was created, but its ID was not returned.");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not create an agent from this template.");
    }
  }

  return (
    <main className="site-shell agents-shell">
      <header className="topbar">
        <Link className="brand" href="/workspace"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link>
        <nav className="topnav"><Link href="/workspace">Workspace</Link><Link href="/">Home</Link></nav>
      </header>

      <section className="agents-section">
        <div className="agents-heading">
          <div><div className="eyebrow">INTELLIGENT WORKSPACE</div><h1>AI Agents</h1><p>Build specialized assistants and connect them to your workflow automation.</p></div>
          <Link className="primary-button" href="/agents/create">+ Create agent</Link>
        </div>

        {error && <p className="auth-message error" role="alert">{error}</p>}

        <div className="agents-subheading"><div><h2>My agents</h2><p>Your private AI assistants</p></div><span className="agent-count">{agents.length} agents</span></div>
        {loading ? <div className="workspace-empty">Loading your agents…</div> : agents.length ? (
          <div className="agents-grid">{agents.map((agent) => (
            <Link href={`/agents/${agent._id}`} className="agent-card" key={agent._id}>
              <div className="agent-card-icon">✳</div><div className="agent-card-type">{agent.capability || "chat"} agent</div>
              <h3>{agent.name}</h3><p>{agent.description || "A personal AI assistant for your workspace."}</p>
              <div className="agent-card-footer"><span>{agent.model || "Model not set"}</span><span>Open →</span></div>
            </Link>
          ))}</div>
        ) : <div className="agents-empty"><div className="agent-card-icon">✳</div><h3>Your agent workspace is ready</h3><p>Create your first AI assistant or start from one of the templates below.</p><Link className="secondary-button" href="/agents/create">Build your first agent →</Link></div>}

        <div className="agents-subheading template-heading"><div><h2>Starter templates</h2><p>Adapt a ready-made assistant to your needs</p></div></div>
        <div className="agents-grid">{templates.map((template) => (
          <article className="agent-card template-card" key={template.name}>
            <div className="agent-card-icon template-icon">◇</div><div className="agent-card-type">STARTER TEMPLATE</div>
            <h3>{template.name}</h3><p>{template.description}</p>
            <button className="agent-template-button" onClick={() => void useTemplate(template)}>Use template →</button>
          </article>
        ))}</div>
        <p className="agents-note">AI chat requires an AI provider key configured on the backend. Agent definitions and conversations are stored in your Synvoraith MongoDB database.</p>
      </section>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { axiosInstance } from "@/helpers/axios";

type Agent = { _id: string; name: string; description?: string; systemPrompt?: string; model?: string; capability?: string; skills?: string[] };
type ChatMessage = { role: "user" | "assistant"; content: string; createdAt?: string };
type ConversationSummary = { _id: string; title?: string; updatedAt?: string };

export default function AgentChatPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [agent, setAgent] = useState<Agent | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState("");
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadAgent = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const { data } = await axiosInstance.get(`/api/v1/agents/${id}`);
      setAgent(data?.data || null);
      const history = await axiosInstance.get(`/api/v1/agents/${id}/conversations`);
      setConversations(Array.isArray(history.data?.data) ? history.data.data : []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not load this agent.");
    } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { void loadAgent(); }, [loadAgent]);

  async function openConversation(conversation: ConversationSummary) {
    try {
      const { data } = await axiosInstance.get(`/api/v1/agents/${id}/conversations/${conversation._id}`);
      setConversationId(conversation._id);
      setMessages(Array.isArray(data?.data?.messages) ? data.data.messages : []);
      setError("");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Could not load conversation history.");
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message || sending) return;
    setInput(""); setError("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    setSending(true);
    try {
      const { data } = await axiosInstance.post(`/api/v1/agents/${id}/chat`, { message, conversationId: conversationId || undefined });
      if (data?.data?.conversationId) setConversationId(data.data.conversationId);
      if (data?.data?.message) setMessages((current) => [...current, { role: "assistant", content: data.data.message }]);
    } catch (err: any) {
      setError(err?.response?.data?.message || "The assistant could not respond. Check your AI provider configuration.");
    } finally { setSending(false); }
  }

  return (
    <main className="site-shell agents-shell">
      <header className="topbar"><Link className="brand" href="/agents"><span className="brand-mark">S</span><span>synvoraith<span className="brand-muted">.ai</span></span></Link><nav className="topnav"><Link href="/agents">Agent library</Link><Link href="/workspace">Workspace</Link></nav></header>
      <section className="agent-chat-section">
        {loading ? <div className="workspace-empty">Loading agent…</div> : !agent ? <div className="agents-empty"><h2>Agent unavailable</h2><p>{error || "This agent could not be found."}</p><Link className="secondary-button" href="/agents">Back to agents</Link></div> : (
          <>
            <div className="agent-chat-heading"><div><div className="eyebrow">SYNVORAITH / AI AGENT</div><h1>{agent.name}</h1><p>{agent.description || "Your personal AI assistant."}</p></div><div className="agent-chat-heading-actions"><Link className="secondary-button" href={`/agents/${id}/edit`}>Edit agent</Link><Link className="secondary-button" href="/agents">← Agent library</Link></div></div>
            <div className="agent-chat-layout">
              <aside className="agent-chat-sidebar"><div className="agent-profile-icon">✳</div><h2>{agent.name}</h2><p>{agent.description || "AI assistant"}</p><div className="agent-profile-meta"><span>MODEL</span><strong>{agent.model || "Not configured"}</strong></div><div className="agent-profile-meta"><span>CAPABILITY</span><strong>{agent.capability || "Chat"}</strong></div><div className="agent-profile-meta"><span>SKILLS</span><strong>{agent.skills?.length ? agent.skills.join(" · ") : "General assistance"}</strong></div><div className="agent-history"><span>RECENT CONVERSATIONS</span>{conversations.length ? conversations.map((conversation) => <button type="button" key={conversation._id} onClick={() => void openConversation(conversation)}>{conversation.title || "Conversation"}<small>{conversation.updatedAt ? new Date(conversation.updatedAt).toLocaleDateString() : ""}</small></button>) : <p>No saved conversations yet.</p>}</div></aside>
              <div className="agent-chat-panel">
                <div className="agent-chat-messages">{messages.length === 0 ? <div className="agent-chat-welcome"><div className="agent-profile-icon">✳</div><h2>Start a conversation</h2><p>Send a message to begin chatting with {agent.name}.</p></div> : messages.map((message, index) => <div className={`agent-message ${message.role}`} key={index}><span>{message.role === "user" ? "YOU" : agent.name.toUpperCase()}</span><p>{message.content}</p></div>)}
                  {sending && <div className="agent-message assistant"><span>{agent.name.toUpperCase()}</span><p>Thinking…</p></div>}
                </div>
                {error && <p className="auth-message error agent-chat-error" role="alert">{error}</p>}
                <form className="agent-chat-composer" onSubmit={sendMessage}><textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2} placeholder="Message your agent…" disabled={sending} /><button className="primary-button" type="submit" disabled={sending || !input.trim()}>{sending ? "Sending…" : "Send ↑"}</button></form>
                <p className="agent-chat-disclaimer">AI responses may be inaccurate. Review important outputs before using them.</p>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

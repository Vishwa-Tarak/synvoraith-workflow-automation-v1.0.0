import type { Request, Response } from "express";
import mongoose from "mongoose";
import ApiResponse from "../lib/ApiResponse.js";
import { Agent, AgentConversation } from "../models/agent.model.js";

const getOwnerId = (req: Request) => String((req as any).user?._id || "");
const isDemoUser = (req: Request) => Boolean((req as any).user?.isDemo);
const rejectDemoMutation = (req: Request, res: Response) => {
  if (!isDemoUser(req)) return false;
  res.status(403).json(new ApiResponse(false, "Demo access is read-only. Create an account to save your own agents."));
  return true;
};

const makeSlug = (name: string) => name.toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "agent";

export async function listAgents(req: Request, res: Response) {
  try {
    const owner = getOwnerId(req);
    if (!mongoose.isValidObjectId(owner)) return res.status(401).json(new ApiResponse(false, "Please sign in again."));
    const ownerFilter: Record<string, unknown> = { owner };
    if (isDemoUser(req)) ownerFilter.slug = "synvoraith-demo-assistant";
    const agents = await Agent.find(ownerFilter).sort({ updatedAt: -1 }).lean();
    return res.status(200).json(new ApiResponse(true, "Agents loaded", agents));
  } catch (error) {
    console.error("listAgents:", error);
    return res.status(500).json(new ApiResponse(false, "Unable to load agents."));
  }
}

export async function createAgent(req: Request, res: Response) {
  if (rejectDemoMutation(req, res)) return;
  try {
    const owner = getOwnerId(req);
    const { name, description = "", systemPrompt, capability = "chat", model = "gpt-4o-mini", skills = [], iconUrl = "" } = req.body || {};
    if (!mongoose.isValidObjectId(owner)) return res.status(401).json(new ApiResponse(false, "Please sign in again."));
    if (typeof name !== "string" || !name.trim() || typeof systemPrompt !== "string" || !systemPrompt.trim()) {
      return res.status(400).json(new ApiResponse(false, "Agent name and instructions are required."));
    }
    if (!["chat", "image", "video", "audio"].includes(capability)) return res.status(400).json(new ApiResponse(false, "Unsupported agent capability."));
    const baseSlug = makeSlug(name);
    const slug = baseSlug + "-" + new mongoose.Types.ObjectId().toString().slice(-6);
    const agent = await Agent.create({ owner, name: name.trim(), slug, description, systemPrompt, capability, model, skills: Array.isArray(skills) ? skills.slice(0, 30) : [], iconUrl });
    return res.status(201).json(new ApiResponse(true, "Agent created", agent));
  } catch (error) {
    console.error("createAgent:", error);
    return res.status(500).json(new ApiResponse(false, "Unable to create agent."));
  }
}

export async function getAgent(req: Request, res: Response) {
  try {
    const owner = getOwnerId(req);
    const { id } = req.params;
    if (!mongoose.isValidObjectId(owner)) return res.status(401).json(new ApiResponse(false, "Please sign in again."));
    const agentFilter: Record<string, unknown> = { _id: id, owner };
    if (isDemoUser(req)) agentFilter.slug = "synvoraith-demo-assistant";
    const agent = await Agent.findOne(agentFilter).lean();
    if (!agent) return res.status(404).json(new ApiResponse(false, "Agent not found."));
    return res.status(200).json(new ApiResponse(true, "Agent loaded", agent));
  } catch (error) {
    console.error("getAgent:", error);
    return res.status(500).json(new ApiResponse(false, "Unable to load agent."));
  }
}

export async function updateAgent(req: Request, res: Response) {
  if (rejectDemoMutation(req, res)) return;
  try {
    const owner = getOwnerId(req);
    const { id } = req.params;
    const allowed = ["name", "description", "systemPrompt", "capability", "model", "skills", "iconUrl", "visibility", "theme"];
    const update: Record<string, unknown> = {};
    for (const key of allowed) if (req.body?.[key] !== undefined) update[key] = req.body[key];
    if (typeof update.name === "string" && update.name.trim()) update.name = update.name.trim();
    if (update.capability !== undefined && !["chat", "image", "video", "audio"].includes(String(update.capability))) {
      return res.status(400).json(new ApiResponse(false, "Unsupported agent capability."));
    }
    const agent = await Agent.findOneAndUpdate({ _id: id, owner }, { $set: update }, { new: true, runValidators: true });
    if (!agent) return res.status(404).json(new ApiResponse(false, "Agent not found."));
    return res.status(200).json(new ApiResponse(true, "Agent updated", agent));
  } catch (error) {
    console.error("updateAgent:", error);
    return res.status(500).json(new ApiResponse(false, "Unable to update agent."));
  }
}

export async function chatWithAgent(req: Request, res: Response) {
  try {
    const owner = getOwnerId(req);
    const { id } = req.params;
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!mongoose.isValidObjectId(owner)) return res.status(401).json(new ApiResponse(false, "Please sign in again."));
    if (!message || message.length > 12000) return res.status(400).json(new ApiResponse(false, "Enter a message (maximum 12,000 characters)."));
    const agentFilter: Record<string, unknown> = { _id: id, owner };
    if (isDemoUser(req)) agentFilter.slug = "synvoraith-demo-assistant";
    const agent = await Agent.findOne(agentFilter);
    if (!agent) return res.status(404).json(new ApiResponse(false, "Agent not found."));
    if (agent.capability !== "chat") return res.status(400).json(new ApiResponse(false, "This agent is configured for media generation; chat is not enabled."));
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return res.status(503).json(new ApiResponse(false, "AI chat is not configured yet. Add an OPENAI_API_KEY to the backend environment before using chat."));
    if (isDemoUser(req)) {
      const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
      const response = await fetch(baseUrl + "/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model: agent.model || process.env.OPENAI_MODEL || "gpt-4o-mini", messages: [{ role: "system", content: agent.systemPrompt }, { role: "user", content: message }], temperature: 0.7 }),
      });
      const payload: any = await response.json().catch(() => ({}));
      if (!response.ok) {
        console.error("AI provider error:", response.status, payload?.error?.message || "unknown");
        return res.status(502).json(new ApiResponse(false, payload?.error?.message || "The AI provider request failed."));
      }
      const answer = payload?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) return res.status(502).json(new ApiResponse(false, "The AI provider returned an empty response."));
      return res.status(200).json(new ApiResponse(true, "Demo reply generated", {
        conversationId: null,
        message: answer,
        messages: [{ role: "user", content: message }, { role: "assistant", content: answer }],
      }));
    }
    let conversation = req.body?.conversationId && mongoose.isValidObjectId(req.body.conversationId)
      ? await AgentConversation.findOne({ _id: req.body.conversationId, agent: agent._id, owner })
      : null;
    if (!conversation) conversation = await AgentConversation.create({ agent: agent._id, owner, title: message.slice(0, 80), messages: [] });
    const history = conversation.messages.slice(-20).map((item: any) => ({ role: item.role, content: item.content }));
    const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
    const response = await fetch(baseUrl + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: agent.model || process.env.OPENAI_MODEL || "gpt-4o-mini", messages: [{ role: "system", content: agent.systemPrompt }, ...history, { role: "user", content: message }], temperature: 0.7 }),
    });
    const payload: any = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("AI provider error:", response.status, payload?.error?.message || "unknown");
      return res.status(502).json(new ApiResponse(false, payload?.error?.message || "The AI provider request failed."));
    }
    const answer = payload?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) return res.status(502).json(new ApiResponse(false, "The AI provider returned an empty response."));
    conversation.messages.push({ role: "user", content: message, createdAt: new Date() } as any);
    conversation.messages.push({ role: "assistant", content: answer, createdAt: new Date() } as any);
    await conversation.save();
    return res.status(200).json(new ApiResponse(true, "Reply generated", { conversationId: conversation._id, message: answer, messages: conversation.messages }));
  } catch (error) {
    console.error("chatWithAgent:", error);
    return res.status(500).json(new ApiResponse(false, "Unable to complete the agent chat."));
  }
}

export async function listAgentConversations(req: Request, res: Response) {
  try {
    if (isDemoUser(req)) return res.status(200).json(new ApiResponse(true, "Demo sessions do not expose shared conversation history", []));
    const owner = getOwnerId(req);
    const { id } = req.params;
    const agent = await Agent.findOne({ _id: id, owner }).select("_id");
    if (!agent) return res.status(404).json(new ApiResponse(false, "Agent not found."));
    const conversations = await AgentConversation.find({ agent: agent._id, owner }).select("title messages createdAt updatedAt").sort({ updatedAt: -1 }).limit(30).lean();
    return res.status(200).json(new ApiResponse(true, "Conversation history loaded", conversations));
  } catch (error) {
    console.error("listAgentConversations:", error);
    return res.status(500).json(new ApiResponse(false, "Unable to load conversation history."));
  }
}

export async function getAgentConversation(req: Request, res: Response) {
  try {
    if (isDemoUser(req)) return res.status(404).json(new ApiResponse(false, "Conversation history is unavailable in demo mode."));
    const owner = getOwnerId(req);
    const { id, conversationId } = req.params;
    const agent = await Agent.findOne({ _id: id, owner }).select("_id");
    if (!agent) return res.status(404).json(new ApiResponse(false, "Agent not found."));
    const conversation = await AgentConversation.findOne({ _id: conversationId, agent: agent._id, owner }).lean();
    if (!conversation) return res.status(404).json(new ApiResponse(false, "Conversation not found."));
    return res.status(200).json(new ApiResponse(true, "Conversation loaded", conversation));
  } catch (error) {
    console.error("getAgentConversation:", error);
    return res.status(500).json(new ApiResponse(false, "Unable to load conversation."));
  }
}

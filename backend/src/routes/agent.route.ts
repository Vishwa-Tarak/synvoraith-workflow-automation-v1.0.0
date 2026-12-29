import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { limitDemoChat } from "../middlewares/demoRateLimit.js";
import { chatWithAgent, createAgent, getAgent, getAgentConversation, listAgentConversations, listAgents, updateAgent } from "../controllers/agent.controller.js";

const agentRouter = Router();
agentRouter.use(authMiddleware);
agentRouter.get("/", listAgents);
agentRouter.post("/", createAgent);
agentRouter.get("/:id", getAgent);
agentRouter.put("/:id", updateAgent);
agentRouter.get("/:id/conversations", listAgentConversations);
agentRouter.get("/:id/conversations/:conversationId", getAgentConversation);
agentRouter.post("/:id/chat", limitDemoChat, chatWithAgent);

export default agentRouter;

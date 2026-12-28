import mongoose, { Schema } from "mongoose";

const agentSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, trim: true, lowercase: true },
  description: { type: String, default: "", maxlength: 500 },
  systemPrompt: { type: String, required: true, default: "You are a helpful AI assistant.", maxlength: 12000 },
  capability: { type: String, enum: ["chat", "image", "video", "audio"], default: "chat" },
  provider: { type: String, enum: ["openai-compatible"], default: "openai-compatible" },
  model: { type: String, default: "gpt-4o-mini" },
  skills: { type: [String], default: [] },
  iconUrl: { type: String, default: "" },
  visibility: { type: String, enum: ["private", "public"], default: "private" },
  theme: { type: String, default: "cosmic" },
}, { timestamps: true });

agentSchema.index({ owner: 1, slug: 1 }, { unique: true });

const conversationSchema = new Schema({
  agent: { type: Schema.Types.ObjectId, ref: "Agent", required: true, index: true },
  owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, default: "New conversation", maxlength: 120 },
  messages: [{
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true, maxlength: 30000 },
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

export const Agent = (mongoose.models.Agent as mongoose.Model<any>) || mongoose.model<any>("Agent", agentSchema);
export const AgentConversation = (mongoose.models.AgentConversation as mongoose.Model<any>) || mongoose.model<any>("AgentConversation", conversationSchema);

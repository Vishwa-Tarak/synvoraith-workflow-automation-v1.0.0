import dotenv from "dotenv";
dotenv.config();
import express from "express";
import startServer from "./helpers/startServer.js";
import { createCredentialForms, createNodeActions, createToolForm, createTriggerActions } from "./helpers/seed.js";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.route.js";
import credentialsRouter from "./routes/credential.route.js";
import workflowRouter from "./routes/workflow.route.js";
import triggerRouter from "./routes/trigger.route.js";
import actionRouter from "./routes/action.route.js";
import toolsRouter from "./routes/tool.route.js";
import cors from "cors";
import executionInstanceRouter from "./routes/execution.route.js";
import agentRouter from "./routes/agent.route.js";

const app = express();
// Render terminates TLS at its proxy; trust the single forwarded client hop for IP-based limits.
app.set("trust proxy", 1);
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

const productionFrontendOrigin = "https://synvoraith-workflow-automation-v1-0-0.netlify.app";
const allowedOrigins = new Set([
  productionFrontendOrigin,
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean),
]);

app.use(cors({
  origin: (origin, callback) => {
    // Permit server-to-server requests and explicitly configured frontend origins.
    const normalizedOrigin = origin?.replace(/\/+$/, "");
    if (!origin || allowedOrigins.has(normalizedOrigin || "")) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "HEAD", "PUT", "PATCH", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.get("/", (_req, res) => {
  res.send("Synvoraith Workflow Automation API");
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "synvoraith-workflow-api" });
});

app.use("/api/v1/user", userRouter);
app.use("/api/v1/credential", credentialsRouter);
app.use("/api/v1/workflow", workflowRouter);
app.use("/api/v1/trigger", triggerRouter);
app.use("/api/v1/action", actionRouter);
app.use("/api/v1/tool", toolsRouter);
app.use("/api/v1/execution", executionInstanceRouter);
app.use("/api/v1/agents", agentRouter);

startServer(app);

// TODO: configure Telegram webhooks per user's credential when a backend URL is available.
setTimeout(() => {
  // Seed functions can be enabled here when required:
  // createNodeActions();
  // createTriggerActions();
  // createCredentialForms();
  // createToolForm();
}, 5000);

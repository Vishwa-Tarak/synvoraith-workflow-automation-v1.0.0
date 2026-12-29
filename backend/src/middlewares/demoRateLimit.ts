import type { NextFunction, Request, Response } from "express";
import type { Model } from "mongoose";
import { createHash } from "node:crypto";
import ApiResponse from "../lib/ApiResponse.js";
import DemoRateLimit from "../models/demoRateLimit.model.js";

const RateLimitModel = DemoRateLimit as Model<any>;

type LimitRule = { scope: string; limit: number; windowMs: number; identity: (req: Request) => string };

const hash = (value: string) => createHash("sha256").update(value).digest("hex");

async function consume(rule: LimitRule, req: Request) {
  const identity = rule.identity(req);
  if (!identity) throw new Error("Rate-limit identity unavailable");
  const now = Date.now();
  const windowStartMs = Math.floor(now / rule.windowMs) * rule.windowMs;
  const windowStart = new Date(windowStartMs);
  const key = hash(rule.scope + ":" + identity);
  const update = {
    $inc: { count: 1 },
    $setOnInsert: { expiresAt: new Date(windowStartMs + rule.windowMs * 2) },
  };
  const options = { upsert: true, new: true, setDefaultsOnInsert: true };
  try {
    return await RateLimitModel.findOneAndUpdate({ key, windowStart }, update, options).lean();
  } catch (error: any) {
    // A simultaneous first request can win the unique-index insert. Retry as an update.
    if (error?.code !== 11000) throw error;
    return DemoRateLimit.findOneAndUpdate({ key, windowStart }, { $inc: { count: 1 } }, { new: true }).lean();
  }
}

export function createMongoRateLimiter(rules: LimitRule[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      let retryAfterSeconds = 0;
      for (const rule of rules) {
        const record = await consume(rule, req);
        if (!record || record.count > rule.limit) {
          const windowStartMs = Math.floor(Date.now() / rule.windowMs) * rule.windowMs;
          retryAfterSeconds = Math.max(retryAfterSeconds, Math.ceil((windowStartMs + rule.windowMs - Date.now()) / 1000));
        }
      }
      if (retryAfterSeconds > 0) {
        res.setHeader("Retry-After", String(retryAfterSeconds));
        return res.status(429).json(new ApiResponse(false, "Demo usage limit reached. Please try again later."));
      }
      return next();
    } catch (error) {
      console.error("Demo rate limiter unavailable:", error);
      return res.status(503).json(new ApiResponse(false, "Demo service is temporarily unavailable. Please try again shortly."));
    }
  };
}

const ipIdentity = (req: Request) => req.ip || req.socket.remoteAddress || "unknown";
const demoAccountIdentity = (req: Request) => {
  const userId = String((req as any).user?._id || "");
  return userId ? userId + ":" + ipIdentity(req) : "";
};

export const limitDemoEntry = createMongoRateLimiter([
  { scope: "demo-entry-ip", limit: 10, windowMs: 60 * 60 * 1000, identity: ipIdentity },
]);

const demoChatLimiter = createMongoRateLimiter([
  { scope: "demo-chat-ip", limit: 20, windowMs: 10 * 60 * 1000, identity: ipIdentity },
  { scope: "demo-chat-account-ip", limit: 20, windowMs: 10 * 60 * 1000, identity: demoAccountIdentity },
]);

export const limitDemoChat = (req: Request, res: Response, next: NextFunction) => {
  if (!(req as any).user?.isDemo) return next();
  return demoChatLimiter(req, res, next);
};

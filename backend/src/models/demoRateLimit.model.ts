import mongoose, { Schema } from "mongoose";

const demoRateLimitSchema = new Schema({
  key: { type: String, required: true },
  windowStart: { type: Date, required: true },
  count: { type: Number, required: true, default: 0 },
  expiresAt: { type: Date, required: true },
}, { versionKey: false });

demoRateLimitSchema.index({ key: 1, windowStart: 1 }, { unique: true });
demoRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const DemoRateLimit = mongoose.models.DemoRateLimit
  || mongoose.model("DemoRateLimit", demoRateLimitSchema);

export default DemoRateLimit;

import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import demoReadOnlyMiddleware from "../middlewares/demoReadOnlyMiddleware.js";
import { executeManualTrigger, executeWebhookTrigger, telegramWebhook } from "../controllers/execution.controller.js";
const executionInstanceRouter = Router()

executionInstanceRouter.route("/:username/:slug/manual")
    .post(authMiddleware,demoReadOnlyMiddleware,executeManualTrigger)

executionInstanceRouter.route("/:username/:slug/webhook")
    .post(authMiddleware,demoReadOnlyMiddleware,executeWebhookTrigger)

executionInstanceRouter.route("/:username/telegram_webhook")
    .post(telegramWebhook)

export default executionInstanceRouter;
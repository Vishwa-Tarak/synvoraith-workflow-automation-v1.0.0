import type { NextFunction, Request, Response } from "express";
import ApiResponse from "../lib/ApiResponse.js";

export default function demoReadOnlyMiddleware(req: Request, res: Response, next: NextFunction) {
  if ((req as any).user?.isDemo) {
    return res.status(403).json(new ApiResponse(false, "Demo access is read-only. Create an account to modify workflows or credentials."));
  }
  next();
}

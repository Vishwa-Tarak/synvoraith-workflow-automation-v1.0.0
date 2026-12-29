import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { limitDemoEntry } from "../middlewares/demoRateLimit.js";
import { userDemoAccess, userSignin, userSignup } from "../controllers/user.controller.js";
const userRouter = Router();

userRouter.route("/demo")
  .post(limitDemoEntry, userDemoAccess);

userRouter.route("/signup")
  .post(userSignup);

userRouter.route("/signin")
  .post(userSignin);

export default userRouter;

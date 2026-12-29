
import type { Request, Response } from "express";
import ApiResponse from "../lib/ApiResponse.js";
import generateAccessToken  from "../helpers/token.js";
import User from "../models/user.model.js";
import { Agent } from "../models/agent.model.js";

export async function userSignup(req: Request, res: Response) {
    try {
      const {username,email,password}=req.body

      const existingUser = await User.findOne({
        $or:[
          {email},
          {username}
        ]
      })

      if(existingUser){
        return res.status(409).json(
                new ApiResponse(false, "User already exists with that username or email")
            )
      }

      const user = await User.create({
        username,
        email,
        password
      })

      const accessToken=generateAccessToken({
        _id:user._id,
        username
      })

      return res
        .cookie("accessToken", accessToken, {
            httpOnly: true,
            sameSite: "none",
            secure: true
        })
        .status(201).json(
            new ApiResponse(true, "User signup successfully", { username: user.username })
        )
    } catch (error) {
        console.log('ERROR :: ',error);
        
        return res.status(500).json(
            new ApiResponse(false, "Failed to signup the user")
        )
    }
}

export async function userSignin(req: Request, res: Response) {
    try {
        const { identifier, password } = req.body;

        if(!identifier || !password){
          return res.status(400).json(
            new ApiResponse(false,"Invalid/Insufficient data provided")
          )
        }

        const user =await User.findOne({
          $or: [
            { email: identifier },
            { username: identifier }
          ]
        })
        
        if(!user){
          return res.status(404).json(
            new ApiResponse(false,"User not found with given username or email")
          )
        }

        if (!await (user as typeof user & { comparePassword: (candidatePassword: string) => Promise<boolean> }).comparePassword(password)) {
          return res.status(401).json(
            new ApiResponse(false,"Incorrect password")
          )
        }

        const accessToken=generateAccessToken({
            _id:user._id,
            username:user.username,
            isDemo: Boolean(user.isDemo)
        })

        return res
          .cookie("accessToken", accessToken, {
              httpOnly: true,
              sameSite: "none",
              secure: true
          })
          .status(200).json(
              new ApiResponse(true, "Login successfull", { username: user.username })
          )
        
    } catch (error) {
        console.log('ERROR :: userSignin : ',error);
        
        return res.status(500).json(
            new ApiResponse(false, "Failed to signin")
        )
    }
}

// Public demo access is disabled unless the deployment owner explicitly configures
// a dedicated demo account through environment variables.
export async function userDemoAccess(_req: Request, res: Response) {
  try {
    if (process.env.DEMO_ACCESS_ENABLED !== "true") {
      return res.status(404).json(new ApiResponse(false, "Demo access is not enabled on this deployment."));
    }

    const username = process.env.DEMO_USERNAME?.trim();
    const email = process.env.DEMO_EMAIL?.trim();
    const password = process.env.DEMO_PASSWORD;

    if (!username || !email || !password || password.length < 12) {
      return res.status(503).json(new ApiResponse(false, "Demo account configuration is incomplete."));
    }

    let user = await User.findOne({ username });
    if (user && (!user.isDemo || user.email.toLowerCase() !== email.toLowerCase())) {
      return res.status(409).json(new ApiResponse(false, "Configured demo username is already assigned to a non-demo account."));
    }
    if (!user) {
      const emailOwner = await User.findOne({ email });
      if (emailOwner) {
        return res.status(409).json(new ApiResponse(false, "Demo email is already assigned to another account."));
      }
      user = await User.create({ username, email, password, isDemo: true });
    }

    // Keep the guest workspace useful on first entry without requiring sign-up.
    const existingDemoAgent = await Agent.findOne({ owner: user._id, slug: "synvoraith-demo-assistant" }).select("_id");
    if (!existingDemoAgent) {
      await Agent.create({
        owner: user._id,
        name: "Synvoraith Demo Assistant",
        slug: "synvoraith-demo-assistant",
        description: "Explore how a task-focused AI assistant can support research, planning, and workflow automation.",
        systemPrompt: "You are the Synvoraith AI demo assistant. Demonstrate practical AI assistance for business workflows, research, planning, and automation. Be clear that this is a demo: do not claim to connect to real services, access private accounts, execute workflows, or perform actions. When asked to perform an external action, explain the steps or provide a safe example instead.",
        capability: "chat",
        model: "gpt-4o-mini",
        skills: ["Business assistance", "Research", "Workflow planning"],
        visibility: "private",
        theme: "cosmic",
      });
    }

    const accessToken = generateAccessToken({ _id: user._id, username: user.username, isDemo: true });
    return res
      .cookie("accessToken", accessToken, {
        httpOnly: true,
        sameSite: "none",
        secure: true
      })
      .status(200)
      .json(new ApiResponse(true, "Demo session started", { username: user.username }));
  } catch (error) {
    console.error("ERROR :: userDemoAccess :", error);
    return res.status(500).json(new ApiResponse(false, "Unable to start demo session."));
  }
}

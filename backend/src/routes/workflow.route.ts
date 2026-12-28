import {Router} from "express"
import authMiddleware from "../middlewares/authMiddleware.js"
import demoReadOnlyMiddleware from "../middlewares/demoReadOnlyMiddleware.js"
import { createWorkflow, getAllWorkflowsOfUser, updateWorkflow } from "../controllers/workflow.controllers.js"
const workflowRouter = Router()

workflowRouter.route("/")
  .get(authMiddleware,getAllWorkflowsOfUser)
  .post(authMiddleware,demoReadOnlyMiddleware,createWorkflow)

workflowRouter.route('/:slug')
  .put(authMiddleware,demoReadOnlyMiddleware,updateWorkflow)

export default workflowRouter;
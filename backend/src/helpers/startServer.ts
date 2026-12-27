import connectDB from "../lib/connectDB.js";
import { createCredentialForms, createNodeActions, createToolForm, createTriggerActions } from "./seed.js";
import { CredentialForm } from "../models/credential.model.js";
import { NodeAction } from "../models/node.model.js";
import { ToolForm } from "../models/tool.model.js";
import { TriggerAction } from "../models/trigger.model.js";

export default async function startServer(app: any) {
  const port = Number(process.env.PORT) || 3001;

  try {
    await connectDB();

    // Populate the editor's built-in catalog only when each collection is empty.
    // This keeps restarts from inserting duplicate seed records.
    if (await TriggerAction.countDocuments() === 0) await createTriggerActions();
    if (await NodeAction.countDocuments() === 0) await createNodeActions();
    if (await CredentialForm.countDocuments() === 0) await createCredentialForms();
    if (await ToolForm.countDocuments() === 0) await createToolForm();

    app.listen(port, "0.0.0.0", () => {
      console.log("Server listening on port:", port);
    });
  } catch (error) {
    console.error("Failed to start server because the database connection or seed setup failed:", error);
    process.exit(1);
  }
}

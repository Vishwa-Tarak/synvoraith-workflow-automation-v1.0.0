import connectDB from "../lib/connectDB.js";

export default async function startServer(app: any) {
  const port = Number(process.env.PORT) || 3001;

  try {
    await connectDB();
    app.listen(port, () => {
      console.log("Server listening on port:", port);
    });
  } catch (error) {
    console.error("Failed to start server because the database connection failed:", error);
    process.exit(1);
  }
}

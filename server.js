import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import taskRoutes from "./routes/taskRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "100kb" }));

// Simple route to confirm that the server is running.
app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "To-Do REST API is running." });
});

app.use("/api/tasks", taskRoutes);

// Development-only route for demonstrating the global 500 error handler.
if (process.env.NODE_ENV !== "production") {
  app.get("/api/dev/trigger-error", (req, res, next) => {
    next(new Error("Development error demonstration."));
  });
}

app.use(notFound);
app.use(errorHandler);

// Start accepting requests only after MongoDB connects successfully.
try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
} catch (error) {
  console.error("Unable to start the application:", error.message);
  process.exit(1);
}

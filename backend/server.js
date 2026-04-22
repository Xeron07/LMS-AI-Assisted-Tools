require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());

// Routes - Modular Architecture (No authentication for development)
app.use("/api/ai/questions", require("./modules/questions/routes"));
app.use("/api/ai/submissions", require("./modules/submissions/routes"));
app.use("/api/ai/solutions", require("./modules/solutions/routes"));
app.use("/api/feedback", require("./modules/feedback/routes"));
app.use("/api/ai/grading", require("./modules/grading/routes"));
app.use("/api/students", require("./modules/students/routes"));
app.use("/api/ai/subjects", require("./modules/subjects/routes"));

// Health check
app.get("/health", (req, res) =>
  res.json({ status: "ok", timestamp: new Date() }),
);

// 404 fallback
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

// Global error handler
app.use((err, req, res, next) => {
  console.error("[Global Error]", err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`LMS AI Backend running on port ${PORT}`);
});

module.exports = app;

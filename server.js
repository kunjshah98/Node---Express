// Load environment variables from .env file before anything else
require("dotenv").config();

const express = require("express");
const path = require("path");
const analyzeRoutes = require("./analyzeController");
const errorHandler = require("./middleware/errorHandler");

// Create the Express application instance
const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Serve uploaded files as static assets so they can be accessed via URL
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health-check endpoint — useful for confirming the server is running
app.get("/", (req, res) => {
  res.json({
    message: "File Upload & Analysis API",
    endpoints: {
      "POST /api/upload": "Upload a single file",
      "POST /api/upload-multiple": "Upload multiple files (max 5)",
      "GET /api/files": "List all uploaded files",
      "GET /api/files/:filename": "Get metadata for a specific file",
      "DELETE /api/files/:filename": "Delete a specific file",
    },
  });
});

// Mount the file analysis routes under /api
app.use("/api", analyzeRoutes);

// Global error handler — must be registered after all routes
app.use(errorHandler);

// Start listening on the configured port
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

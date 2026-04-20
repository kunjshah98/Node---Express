// Global error-handling middleware
// Express identifies this as an error handler because it has 4 parameters (err, req, res, next)
function errorHandler(err, req, res, next) {
  // Log the full error stack to the server console for debugging
  console.error("Unhandled error:", err.stack || err.message);

  // Multer throws specific error codes for file-related issues
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      error: "File too large",
      maxSize: process.env.MAX_FILE_SIZE || "5242880",
    });
  }

  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return res.status(400).json({
      error: "Unexpected field name in upload. Check the API docs for correct field names.",
    });
  }

  // Generic fallback for any other unhandled error
  res.status(500).json({
    error: "Internal server error",
    message: err.message,
  });
}

module.exports = errorHandler;

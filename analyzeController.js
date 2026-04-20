const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// --- Multer configuration ---
// Define where and how uploaded files are stored on disk
const storage = multer.diskStorage({
  // All uploads go into the "uploads" directory
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "uploads"));
  },
  // Generate a unique filename: timestamp-originalname (avoids collisions)
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

// Filter to restrict which file types are accepted
const fileFilter = (req, file, cb) => {
  const allowedTypes = (process.env.ALLOWED_TYPES || "").split(",");

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true); // Accept the file
  } else {
    // Reject the file with a descriptive error
    cb(new Error(`File type "${file.mimetype}" is not allowed. Allowed: ${allowedTypes.join(", ")}`), false);
  }
};

// Build the multer instance with storage, size limit, and type filter
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // Default 5MB
  },
});

// --- Helper: build file metadata object ---
// Reads file stats from disk and returns a consistent metadata shape
function getFileMetadata(filename) {
  const filePath = path.join(__dirname, "uploads", filename);
  const stats = fs.statSync(filePath);

  return {
    filename,
    originalName: filename.replace(/^\d+-/, ""), // Strip the timestamp prefix
    size: stats.size,
    sizeFormatted: formatBytes(stats.size),
    extension: path.extname(filename).slice(1) || "none",
    uploadedAt: stats.birthtime,
    lastModified: stats.mtime,
    path: `/uploads/${filename}`,
  };
}

// --- Helper: human-readable file sizes ---
function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(2))} ${sizes[i]}`;
}

// ============================================================
// ROUTES
// ============================================================

// POST /api/upload — Upload a single file
// "file" is the form-data field name the client must use
router.post("/upload", (req, res, next) => {
  // Wrap multer in a callback so we can catch its errors cleanly
  upload.single("file")(req, res, (err) => {
    if (err) {
      // Multer-specific errors (file too large, wrong type, etc.)
      return res.status(400).json({ error: err.message });
    }

    // No file was included in the request
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded. Use form field name 'file'." });
    }

    // Success — return metadata about the uploaded file
    const metadata = getFileMetadata(req.file.filename);
    res.status(201).json({
      message: "File uploaded successfully",
      file: metadata,
    });
  });
});

// POST /api/upload-multiple — Upload up to 5 files at once
// "files" is the form-data field name for the array of files
router.post("/upload-multiple", (req, res, next) => {
  upload.array("files", 5)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded. Use form field name 'files'." });
    }

    // Map each uploaded file to its metadata
    const filesMetadata = req.files.map((f) => getFileMetadata(f.filename));
    res.status(201).json({
      message: `${req.files.length} file(s) uploaded successfully`,
      files: filesMetadata,
    });
  });
});

// GET /api/files — List every file currently in the uploads directory
router.get("/files", (req, res, next) => {
  const uploadsDir = path.join(__dirname, "uploads");

  // Read directory contents, filtering out hidden/system files like .gitkeep
  const files = fs
    .readdirSync(uploadsDir)
    .filter((f) => !f.startsWith("."));

  if (files.length === 0) {
    return res.json({ message: "No files found", files: [] });
  }

  const filesMetadata = files.map((f) => getFileMetadata(f));
  res.json({
    count: files.length,
    files: filesMetadata,
  });
});

// GET /api/files/:filename — Get metadata for one specific file
router.get("/files/:filename", (req, res, next) => {
  const filePath = path.join(__dirname, "uploads", req.params.filename);

  // Verify the file exists before trying to read stats
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found" });
  }

  const metadata = getFileMetadata(req.params.filename);
  res.json({ file: metadata });
});

// DELETE /api/files/:filename — Remove a file from the server
router.delete("/files/:filename", (req, res, next) => {
  const filePath = path.join(__dirname, "uploads", req.params.filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found" });
  }

  // Delete the file from disk
  fs.unlinkSync(filePath);
  res.json({ message: `File "${req.params.filename}" deleted successfully` });
});

module.exports = router;

# File Upload & Analysis API

A Node.js + Express REST API for uploading, listing, inspecting, and deleting files. Uses **multer** for multipart file handling and **dotenv** for configuration.

---

## Installation

```bash
# 1. Clone or navigate to the project directory
cd "Node + Express"

# 2. Install dependencies
npm install
```

This installs Express, multer, dotenv, and nodemon (dev).

---

## Running the Server

```bash
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

The server starts on **http://localhost:3000** by default. Change the port in the `.env` file.

---

## Environment Variables

| Variable        | Default   | Description                          |
| --------------- | --------- | ------------------------------------ |
| `PORT`          | `3000`    | Server port                          |
| `MAX_FILE_SIZE` | `5242880` | Max upload size in bytes (5 MB)      |
| `ALLOWED_TYPES` | see .env  | Comma-separated list of MIME types   |

---

## API Endpoints

### `GET /` — Health Check

Returns a list of available endpoints.

```bash
curl http://localhost:3000/
```

---

### `POST /api/upload` — Upload a Single File

Upload one file using the form field name **`file`**.

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@./photo.jpg"
```

**Response (201):**
```json
{
  "message": "File uploaded successfully",
  "file": {
    "filename": "1713600000000-photo.jpg",
    "originalName": "photo.jpg",
    "size": 204800,
    "sizeFormatted": "200 KB",
    "extension": "jpg",
    "uploadedAt": "2026-04-20T12:00:00.000Z",
    "lastModified": "2026-04-20T12:00:00.000Z",
    "path": "/uploads/1713600000000-photo.jpg"
  }
}
```

---

### `POST /api/upload-multiple` — Upload Multiple Files

Upload up to 5 files using the form field name **`files`**.

```bash
curl -X POST http://localhost:3000/api/upload-multiple \
  -F "files=@./photo1.jpg" \
  -F "files=@./photo2.png"
```

---

### `GET /api/files` — List All Uploaded Files

```bash
curl http://localhost:3000/api/files
```

**Response (200):**
```json
{
  "count": 2,
  "files": [ ... ]
}
```

---

### `GET /api/files/:filename` — Get File Metadata

```bash
curl http://localhost:3000/api/files/1713600000000-photo.jpg
```

---

### `DELETE /api/files/:filename` — Delete a File

```bash
curl -X DELETE http://localhost:3000/api/files/1713600000000-photo.jpg
```

**Response (200):**
```json
{
  "message": "File \"1713600000000-photo.jpg\" deleted successfully"
}
```

---

## Project Structure

```
Node + Express/
├── server.js               # App entry point — configures Express and starts the server
├── analyzeController.js    # Route handlers for upload, list, get, delete
├── middleware/
│   └── errorHandler.js     # Global error-handling middleware
├── uploads/                # Uploaded files stored here (git-ignored)
├── .env                    # Environment configuration
├── .gitignore
├── package.json
└── README.md
```

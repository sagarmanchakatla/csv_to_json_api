const express = require("express");
const path = require("path");
require("dotenv").config();

const { testConnection, initializeDatabase } = require("./config/db");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", uploadRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "CSV to JSON Converter API",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      database_health: "/api/health/db",
      upload: "POST /api/upload",
      stats: "/api/stats",
    },
    instructions: {
      upload: 'Send POST request with CSV file using form field "csvfile"',
    },
  });
});

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    console.log("\nTesting database connection...");
    const dbConnected = await testConnection();

    if (!dbConnected) {
      console.error("Cannot start server without database connection");
      process.exit(1);
    }

    await initializeDatabase();

    const fs = require("fs");
    const uploadPath = process.env.UPLOAD_PATH || "./uploads";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
      console.log(`📁 Created upload directory: ${uploadPath}`);
    }

    app.listen(PORT, () => {
      console.log(`
Server is running at http://localhost:${PORT}
      \n`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
  process.exit(1);
});

process.on("SIGINT", () => {
  console.log("\n Server shutting down gracefully...");
  process.exit(0);
});

startServer();

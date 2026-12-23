require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http");
const mongoose = require("mongoose");

const { Server } = require("socket.io");

const connectDB = require("./src/config/db");

// Existing routes
const authRoutes = require("./src/routes/authRoutes");
const categoryRoutes = require("./src/routes/categoryRoutes");
const startupRoutes = require("./src/routes/startupRoutes");
const requestRoutes = require("./src/routes/requestRoutes");
const adminRoutes = require("./src/routes/adminRoutes");

// Recruitment routes
const jobRoutes = require("./src/routes/jobRoutes");
const applicationRoutes = require("./src/routes/applicationRoutes");

// Company and workspace routes
const companyRoutes = require("./src/routes/companyRoutes");
const workspaceRoutes = require("./src/routes/workspaceRoutes");

// Messaging routes
const messageRoutes = require("./src/routes/messageRoutes");

// Task management routes
const taskRoutes = require("./src/routes/taskRoutes");

// Socket handler
const { initializeSocket } = require("./src/socket/socketHandler");

// Models
const JobApplication = require("./src/models/JobApplication");
const Company = require("./src/models/Company");
const Workspace = require("./src/models/Workspace");
const WorkspaceMember = require("./src/models/WorkspaceMember");
const Message = require("./src/models/Message");
const Task = require("./src/models/Task");
const TaskComment = require("./src/models/TaskComment");

const app = express();

const server = http.createServer(app);

const PORT = process.env.PORT || 5000;

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173,http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim());

const validateOrigin = (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }

  callback(new Error("Origin not allowed by CORS"));
};

// Express CORS
app.use(
  cors({
    origin: validateOrigin,
    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization", "x-user-id"],
  }),
);

// Socket.IO
const io = new Server(server, {
  cors: {
    origin: validateOrigin,
    methods: ["GET", "POST"],
    credentials: true,
  },

  maxHttpBufferSize: 100000,
  pingTimeout: 20000,
  pingInterval: 25000,
});

app.set("io", io);

initializeSocket(io);

// Request parsing
app.use(
  express.json({
    limit: "2mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb",
  }),
);

// Static uploads
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res) => {
      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  }),
);

// Existing APIs
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/startups", startupRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/admin", adminRoutes);

// Recruitment APIs
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);

// Company and workspace APIs
app.use("/api/companies", companyRoutes);
app.use("/api/workspaces", workspaceRoutes);

// Messaging API
app.use("/api/messages", messageRoutes);

// Task management API
app.use("/api/tasks", taskRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "StartupConnect API is running",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,

    database: connected ? "connected" : "disconnected",

    socketIO: "initialized",

    taskManagement: "registered",

    timestamp: new Date().toISOString(),
  });
});

// Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  const status = error.statusCode || error.status || 500;

  res.status(status).json({
    success: false,

    message: status < 500 ? error.message : "Internal server error",
  });
});

// Start backend
const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    await connectDB();

    // Ensure required database indexes exist
    await Promise.all([
      JobApplication.createIndexes(),
      Company.createIndexes(),
      Workspace.createIndexes(),
      WorkspaceMember.createIndexes(),
      Message.createIndexes(),
      Task.createIndexes(),
      TaskComment.createIndexes(),
    ]);

    server.listen(PORT, () => {
      console.log(`StartupConnect running on port ${PORT}`);

      console.log("Socket.IO real-time messaging enabled");

      console.log("Task management API registered");
    });
  } catch (error) {
    console.error("Server startup failed:", error);

    process.exit(1);
  }
};

startServer();

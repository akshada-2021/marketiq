import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import websiteAnalyzerRoutes from "./routes/websiteAnalyzerRoutes";
import googleAnalyticsRoutes from "./routes/googleAnalyticsRoutes";

const app = express();

/* ========================================
   CORS
======================================== */

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
    ],
    credentials: true,
  }),
);

/* ========================================
   BODY PARSING
======================================== */

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

/* ========================================
   ROOT
======================================== */

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "MarketIQ API is running",
  });
});

/* ========================================
   HEALTH
======================================== */

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "MarketIQ API is connected",
    timestamp: new Date().toISOString(),
  });
});

/* ========================================
   AUTH
======================================== */

app.use(
  "/api/auth",
  authRoutes,
);

/* ========================================
   USERS
======================================== */

app.use(
  "/api/users",
  userRoutes,
);

/* ========================================
   WEBSITE ANALYZER
======================================== */

app.use(
  "/api/website-analyzer",
  websiteAnalyzerRoutes,
);

/* ========================================
   GOOGLE ANALYTICS
======================================== */

app.use(
  "/api/google-analytics",
  googleAnalyticsRoutes,
);

/* ========================================
   404
======================================== */

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

export default app;
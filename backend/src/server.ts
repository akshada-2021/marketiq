import "dotenv/config";

import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import websiteAnalyzerRoutes from "./routes/websiteAnalyzerRoutes";
import googleAnalyticsRoutes from "./routes/googleAnalyticsRoutes";

const app = express();

/* =========================================================
   ENVIRONMENT CHECK
========================================================= */

console.log("========================================");
console.log("MarketIQ Backend Starting...");
console.log("========================================");

console.log(
  "JWT_SECRET loaded:",
  Boolean(process.env.JWT_SECRET),
);

console.log(
  "DATABASE_URL loaded:",
  Boolean(process.env.DATABASE_URL),
);

console.log(
  "GOOGLE_CLIENT_ID loaded:",
  Boolean(process.env.GOOGLE_CLIENT_ID),
);

console.log(
  "GOOGLE_CLIENT_SECRET loaded:",
  Boolean(process.env.GOOGLE_CLIENT_SECRET),
);

console.log(
  "GOOGLE_REDIRECT_URI:",
  process.env.GOOGLE_REDIRECT_URI || "NOT SET",
);

/* =========================================================
   CORS
========================================================= */

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://marketiq-xi.vercel.app",
    ],

    credentials: true,
  }),
);

/* =========================================================
   BODY PARSER
========================================================= */

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  }),
);

/* =========================================================
   REQUEST LOGGER
========================================================= */

app.use(
  (req, _res, next) => {
    console.log(
      `${new Date().toISOString()} ${req.method} ${req.originalUrl}`,
    );

    next();
  },
);

/* =========================================================
   ROOT
========================================================= */

app.get(
  "/",
  (_req, res) => {
    return res.status(200).json({
      success: true,
      message: "MarketIQ API is running",
    });
  },
);

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get(
  "/api/health",
  (_req, res) => {
    return res.status(200).json({
      success: true,
      message: "MarketIQ API is connected",
      timestamp: new Date().toISOString(),
    });
  },
);

/* =========================================================
   DEBUG ROUTE
========================================================= */

app.get(
  "/api/debug",
  (_req, res) => {
    return res.status(200).json({
      success: true,

      message:
        "Debug route is working",

      routes: {
        root: "/",
        health: "/api/health",
        debug: "/api/debug",
        auth: "/api/auth",
        users: "/api/users",

        websiteAnalyzer:
          "/api/website-analyzer",

        googleAnalytics:
          "/api/google-analytics",
      },
    });
  },
);

/* =========================================================
   AUTH ROUTES
========================================================= */

app.use(
  "/api/auth",
  authRoutes,
);

/* =========================================================
   USER ROUTES
========================================================= */

app.use(
  "/api/users",
  userRoutes,
);

/* =========================================================
   WEBSITE ANALYZER ROUTES
========================================================= */

app.use(
  "/api/website-analyzer",
  websiteAnalyzerRoutes,
);

/* =========================================================
   GOOGLE ANALYTICS ROUTES
========================================================= */

app.use(
  "/api/google-analytics",
  googleAnalyticsRoutes,
);

/* =========================================================
   404 HANDLER
========================================================= */

app.use(
  (req, res) => {
    console.log(
      "404 ROUTE NOT FOUND:",
      req.method,
      req.originalUrl,
    );

    return res.status(404).json({
      success: false,

      message:
        "API route not found",

      path:
        req.originalUrl,
    });
  },
);

/* =========================================================
   GLOBAL ERROR HANDLER
========================================================= */

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(
      "GLOBAL SERVER ERROR:",
      error,
    );

    return res.status(500).json({
      success: false,

      message:
        "Internal server error",

      error:
        error instanceof Error
          ? error.message
          : String(error),
    });
  },
);

/* =========================================================
   START SERVER
========================================================= */

const PORT =
  Number(process.env.PORT) || 5000;

const HOST =
  process.env.HOST || "127.0.0.1";

app.listen(
  PORT,
  HOST,
  () => {
    console.log("");

    console.log(
      "========================================",
    );

    console.log(
      "       MARKETIQ BACKEND RUNNING",
    );

    console.log(
      "========================================",
    );

    console.log(
      `Server: http://localhost:${PORT}`,
    );

    console.log(
      `Health: http://localhost:${PORT}/api/health`,
    );

    console.log(
      `Debug: http://localhost:${PORT}/api/debug`,
    );

    console.log(
      `Website Analyzer: http://localhost:${PORT}/api/website-analyzer`,
    );

    console.log(
      `Google Analytics: http://localhost:${PORT}/api/google-analytics`,
    );

    console.log(
      `Frontend: ${
        process.env.FRONTEND_URL ||
        "http://localhost:5173"
      }`,
    );

    console.log(
      "========================================",
    );

    console.log("");
  },
);
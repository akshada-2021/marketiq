import "dotenv/config";

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import cors from "cors";

import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import websiteRoutes from "./routes/websiteRoutes";
import websiteAnalyzerRoutes from "./routes/websiteAnalyzerRoutes";
import googleAnalyticsRoutes from "./routes/googleAnalyticsRoutes";

const app = express();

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
  (
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void => {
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
  (
    _req: Request,
    res: Response,
  ) => {
    return res.status(200).json({
      success: true,
      message:
        "MarketIQ API is running",
    });
  },
);

/* =========================================================
   HEALTH
========================================================= */

app.get(
  "/api/health",
  (
    _req: Request,
    res: Response,
  ) => {
    return res.status(200).json({
      success: true,
      message:
        "MarketIQ API is connected",
      timestamp:
        new Date().toISOString(),
    });
  },
);

/* =========================================================
   DEBUG
========================================================= */

app.get(
  "/api/debug",
  (
    _req: Request,
    res: Response,
  ) => {
    return res.status(200).json({
      success: true,

      message:
        "Debug route is working",

      routes: {
        root: "/",
        health:
          "/api/health",
        debug:
          "/api/debug",
        auth:
          "/api/auth",
        users:
          "/api/users",
        websites:
          "/api/websites",
        websiteAnalyzer:
          "/api/website-analyzer",
        googleAnalytics:
          "/api/google-analytics",
      },
    });
  },
);

/* =========================================================
   AUTH
========================================================= */

app.use(
  "/api/auth",
  authRoutes,
);

/* =========================================================
   USERS
========================================================= */

app.use(
  "/api/users",
  userRoutes,
);

/* =========================================================
   WEBSITES
========================================================= */

app.use(
  "/api/websites",
  websiteRoutes,
);

/* =========================================================
   WEBSITE ANALYZER
========================================================= */

app.use(
  "/api/website-analyzer",
  websiteAnalyzerRoutes,
);

/* =========================================================
   GOOGLE ANALYTICS
========================================================= */

app.use(
  "/api/google-analytics",
  googleAnalyticsRoutes,
);

/* =========================================================
   404
========================================================= */

app.use(
  (
    req: Request,
    res: Response,
  ) => {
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
    _req: Request,
    res: Response,
    _next: NextFunction,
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

export default app;
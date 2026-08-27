import express from "express";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://marketiq-xi.vercel.app",
    ],
    credentials: true,
  })
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "MarketIQ API is running",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "MarketIQ API is connected",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/debug", (_req, res) => {
  res.json({
    success: true,
    message: "app.ts is definitely running",
  });
});

app.get("/api/website-analyzer/test", (_req, res) => {
  res.json({
    success: true,
    message: "Website Analyzer route is working",
  });
});

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
    path: _req.originalUrl,
  });
});

export default app;
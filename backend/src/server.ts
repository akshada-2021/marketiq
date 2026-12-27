
import "dotenv/config";
import app from "./app";

const PORT = Number(process.env.PORT) || 5000;

// Render requires the server to listen on 0.0.0.0
const HOST = "0.0.0.0";

console.log("-----------------------------------");
console.log("MarketIQ Backend Starting...");
console.log("-----------------------------------");

console.log("JWT_SECRET loaded:", Boolean(process.env.JWT_SECRET));
console.log("DATABASE_URL loaded:", Boolean(process.env.DATABASE_URL));
console.log(
  "GOOGLE_CLIENT_ID loaded:",
  Boolean(process.env.GOOGLE_CLIENT_ID)
);
console.log(
  "GOOGLE_CLIENT_SECRET loaded:",
  Boolean(process.env.GOOGLE_CLIENT_SECRET)
);
console.log(
  "GOOGLE_REDIRECT_URI:",
  process.env.GOOGLE_REDIRECT_URI || "NOT SET"
);
console.log(
  "FRONTEND_URL:",
  process.env.FRONTEND_URL || "NOT SET"
);

const server = app.listen(PORT, HOST, () => {
  console.log("-----------------------------------");
  console.log("MARKETIQ BACKEND RUNNING");
  console.log("-----------------------------------");
  console.log(`Host: ${HOST}`);
  console.log(`Port: ${PORT}`);
  console.log(`Health: /api/health`);
  console.log(`Debug: /api/debug`);
  console.log(`Website Analyzer: /api/website-analyzer`);
  console.log(`Websites: /api/websites`);
  console.log(`Google Analytics: /api/google-analytics`);
  console.log("-----------------------------------");
});

server.on("error", (error) => {
  console.error("Server startup error:", error);
  process.exit(1);
});

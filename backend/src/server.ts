import "dotenv/config";

import app from "./app";

/* =========================================================
   CONFIG
========================================================= */

const PORT =
  Number(process.env.PORT) ||
  5000;

const HOST =
  process.env.HOST ||
  "127.0.0.1";

/* =========================================================
   STARTUP
========================================================= */

console.log(
  "========================================",
);

console.log(
  "MarketIQ Backend Starting...",
);

console.log(
  "========================================",
);

console.log(
  "JWT_SECRET loaded:",
  Boolean(
    process.env.JWT_SECRET,
  ),
);

console.log(
  "DATABASE_URL loaded:",
  Boolean(
    process.env.DATABASE_URL,
  ),
);

console.log(
  "GOOGLE_CLIENT_ID loaded:",
  Boolean(
    process.env.GOOGLE_CLIENT_ID,
  ),
);

console.log(
  "GOOGLE_CLIENT_SECRET loaded:",
  Boolean(
    process.env.GOOGLE_CLIENT_SECRET,
  ),
);

console.log(
  "GOOGLE_REDIRECT_URI:",
  process.env.GOOGLE_REDIRECT_URI ||
    "NOT SET",
);

console.log(
  "FRONTEND_URL:",
  process.env.FRONTEND_URL ||
    "http://localhost:5173",
);

/* =========================================================
   SERVER
========================================================= */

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
      `Websites: http://localhost:${PORT}/api/websites`,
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
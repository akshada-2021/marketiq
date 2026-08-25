import "dotenv/config";

import app from "./app";

/* ========================================
   PORT
======================================== */

const PORT = Number(process.env.PORT) || 5000;

/* ========================================
   START SERVER
======================================== */

app.listen(PORT, () => {
  console.log(
    `MarketIQ backend running on http://localhost:${PORT}`,
  );
});
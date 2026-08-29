import express from "express";

import {
  analyzeWebsite,
} from "../controllers/websiteAnalyzerController";

import {
  authenticate,
} from "../middleware/authMiddleware";

const router = express.Router();

/* =========================================================
   WEBSITE ANALYZER HEALTH / INFO
========================================================= */

router.get(
  "/",
  (_req, res) => {
    return res.status(200).json({
      success: true,
      message:
        "Website Analyzer API is working",
      endpoint:
        "POST /api/website-analyzer/analyze",
    });
  },
);

/* =========================================================
   ANALYZE WEBSITE
========================================================= */

router.post(
  "/analyze",
  authenticate,
  analyzeWebsite,
);

export default router;
import express from "express";

import {
  analyzeWebsite,
} from "../controllers/websiteAnalyzerController";

import {
  authenticate,
} from "../middleware/authMiddleware";

const router =
  express.Router();


/* ========================================
   TEST
======================================== */

router.get(
  "/test",
  (_req, res) => {
    return res.json({
      success: true,
      message:
        "Website Analyzer route is working",
    });
  },
);


/* ========================================
   ANALYZE WEBSITE
======================================== */

router.post(
  "/analyze",
  authenticate,
  analyzeWebsite,
);


export default router;
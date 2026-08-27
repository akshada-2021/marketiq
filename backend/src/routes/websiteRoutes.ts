import express from "express";

import {
  getUserWebsites,
  connectPropertyToWebsite,
  disconnectPropertyFromWebsite,
} from "../controllers/websiteController";

import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

/**
 * =========================================================
 * GET USER WEBSITES
 * =========================================================
 */

router.get(
  "/",
  authenticate,
  getUserWebsites,
);

/**
 * =========================================================
 * CONNECT GA4 PROPERTY TO WEBSITE
 * =========================================================
 */

router.post(
  "/:websiteId/google-analytics",
  authenticate,
  connectPropertyToWebsite,
);

/**
 * =========================================================
 * DISCONNECT GA4 PROPERTY
 * =========================================================
 */

router.delete(
  "/:websiteId/google-analytics",
  authenticate,
  disconnectPropertyFromWebsite,
);

export default router;
import express from "express";

import {
  getWebsiteGA4ReportController,
  getGoogleAnalyticsStatusController,
  getGA4PropertiesController,
  selectGA4PropertyController,
  getGoogleAnalyticsConnectUrlController,
  googleAnalyticsCallbackController,
  disconnectGoogleAnalyticsAccountController,
} from "../controllers/googleAnalyticsController";

import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

/* =========================================================
   GOOGLE ANALYTICS CONNECT URL
========================================================= */

router.get(
  "/connect-url",
  authenticate,
  getGoogleAnalyticsConnectUrlController,
);

/* =========================================================
   GOOGLE OAUTH CALLBACK
========================================================= */

router.get(
  "/callback",
  googleAnalyticsCallbackController,
);

/* =========================================================
   GOOGLE ANALYTICS STATUS
========================================================= */

router.get(
  "/status",
  authenticate,
  getGoogleAnalyticsStatusController,
);

/* =========================================================
   GET GA4 PROPERTIES
========================================================= */

router.get(
  "/properties",
  authenticate,
  getGA4PropertiesController,
);

/* =========================================================
   SELECT GA4 PROPERTY
========================================================= */

router.post(
  "/property",
  authenticate,
  selectGA4PropertyController,
);

/* =========================================================
   DISCONNECT GOOGLE ANALYTICS
========================================================= */

router.post(
  "/disconnect",
  authenticate,
  disconnectGoogleAnalyticsAccountController,
);

/* =========================================================
   GET WEBSITE GA4 REPORT
========================================================= */

router.get(
  "/report/:websiteId",
  authenticate,
  getWebsiteGA4ReportController,
);

/* =========================================================
   DEFAULT EXPORT
========================================================= */

export default router;
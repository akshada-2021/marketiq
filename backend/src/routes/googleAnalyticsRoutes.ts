import { Router } from "express";

import {
  connectGoogleAnalytics,
  connectGoogleAnalyticsTest,
  googleAnalyticsCallback,
  getGoogleAnalyticsStatusController,
  getGoogleAnalyticsPropertiesController,
  getGoogleAnalyticsReportController,
} from "../controllers/googleAnalyticsController";

import {
  authenticate,
} from "../middleware/authMiddleware";

const router = Router();

/* ========================================
   CONNECT GOOGLE ANALYTICS
   Logged-in user only
======================================== */

router.get(
  "/connect",
  authenticate,
  connectGoogleAnalytics,
);

/* ========================================
   GOOGLE ANALYTICS CONNECTION STATUS
   Logged-in user only
======================================== */

router.get(
  "/status",
  authenticate,
  getGoogleAnalyticsStatusController,
);

/* ========================================
   TEMPORARY TEST CONNECT

   Example:
   /api/google-analytics/connect-test/1

   DO NOT KEEP THIS FOR PRODUCTION.
======================================== */

router.get(
  "/connect-test/:userId",
  connectGoogleAnalyticsTest,
);

/* ========================================
   GOOGLE OAUTH CALLBACK

   Google redirects here.

   DO NOT use authenticate here.
======================================== */

router.get(
  "/callback",
  googleAnalyticsCallback,
);

/* ========================================
   GET GOOGLE ANALYTICS PROPERTIES

   Logged-in user only
======================================== */

router.get(
  "/properties",
  authenticate,
  getGoogleAnalyticsPropertiesController,
);

/* ========================================
   GET GOOGLE ANALYTICS REPORT

   Logged-in user only

   Example:

   /api/google-analytics/report
     ?propertyId=551454443
     &startDate=30daysAgo
     &endDate=today
======================================== */

router.get(
  "/report",
  authenticate,
  getGoogleAnalyticsReportController,
);

export default router;
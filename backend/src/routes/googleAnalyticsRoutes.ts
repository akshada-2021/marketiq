import express from "express";

import {
  connectGoogleAnalyticsController,
  googleAnalyticsCallbackController,
  getGoogleAnalyticsStatusController,
  getGA4PropertiesController,
  selectGA4PropertyController,
  disconnectGoogleAnalyticsAccountController,
  getWebsiteGA4ReportController,
} from "../controllers/googleAnalyticsController";

import {
  authenticate,
} from "../middleware/authMiddleware";

const router = express.Router();

/* =========================================================
   BASE ROUTE

   GET /api/google-analytics
========================================================= */

router.get(
  "/",
  (_req, res) => {
    return res.status(200).json({
      success: true,

      message:
        "Google Analytics API is working",

      routes: {
        connect:
          "/api/google-analytics/connect-url",

        callback:
          "/api/google-analytics/callback",

        status:
          "/api/google-analytics/status",

        properties:
          "/api/google-analytics/properties",

        property:
          "/api/google-analytics/property",

        disconnect:
          "/api/google-analytics/disconnect",

        report:
          "/api/google-analytics/report/:websiteId",
      },
    });
  },
);

/* =========================================================
   GOOGLE OAUTH CALLBACK

   IMPORTANT:
   No JWT authentication here.

   Google redirects to this URL with:

   ?code=...
   ?state=...
========================================================= */

router.get(
  "/callback",
  googleAnalyticsCallbackController,
);

/* =========================================================
   CONNECT

   GET /api/google-analytics/connect-url
========================================================= */

router.get(
  "/connect-url",
  authenticate,
  connectGoogleAnalyticsController,
);

/* =========================================================
   STATUS

   GET /api/google-analytics/status
========================================================= */

router.get(
  "/status",
  authenticate,
  getGoogleAnalyticsStatusController,
);

/* =========================================================
   PROPERTIES

   GET /api/google-analytics/properties
========================================================= */

router.get(
  "/properties",
  authenticate,
  getGA4PropertiesController,
);

/* =========================================================
   SELECT PROPERTY

   POST /api/google-analytics/property
========================================================= */

router.post(
  "/property",
  authenticate,
  selectGA4PropertyController,
);

/* =========================================================
   DISCONNECT

   POST /api/google-analytics/disconnect
========================================================= */

router.post(
  "/disconnect",
  authenticate,
  disconnectGoogleAnalyticsAccountController,
);

/* =========================================================
   WEBSITE GA4 REPORT

   GET /api/google-analytics/report/:websiteId

   Example:

   GET /api/google-analytics/report/1
       ?startDate=2026-08-01
       &endDate=2026-08-29
========================================================= */

router.get(
  "/report/:websiteId",
  authenticate,
  getWebsiteGA4ReportController,
);

export default router;
import type { Response } from "express";

import type { AuthRequest } from "../middleware/authMiddleware";

import {
  getWebsiteGA4Report,
  getGoogleAnalyticsStatus,
  getGA4Properties,
  selectGA4Property,
  getGoogleAuthorizationUrl,
  handleGoogleCallback,
  disconnectGoogleAnalytics,
} from "../services/googleAnalyticsService";

/* =========================================================
   GET GOOGLE OAUTH URL
========================================================= */

export const getGoogleAnalyticsConnectUrlController =
  async (
    req: AuthRequest,
    res: Response,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const url =
        getGoogleAuthorizationUrl(
          req.user.userId,
        );

      return res.status(200).json({
        success: true,
        data: {
          url,
        },
      });
    } catch (error) {
      console.error(
        "Google OAuth URL error:",
        error,
      );

      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to start Google Analytics connection",
      });
    }
  };


/* =========================================================
   GOOGLE OAUTH CALLBACK
========================================================= */

export const googleAnalyticsCallbackController =
  async (
    req: AuthRequest,
    res: Response,
  ) => {
    try {
      const code =
        typeof req.query.code === "string"
          ? req.query.code
          : null;

      const state =
        typeof req.query.state === "string"
          ? req.query.state
          : null;

      const error =
        typeof req.query.error === "string"
          ? req.query.error
          : null;

      /* ========================================
         GOOGLE RETURNED AN ERROR
      ======================================== */

      if (error) {
        console.error(
          "Google OAuth error:",
          error,
        );

        return res.redirect(
          `${
            process.env.FRONTEND_URL ||
            "http://localhost:5173"
          }/dashboard/settings?googleAnalytics=error`,
        );
      }

      /* ========================================
         VALIDATE CODE + STATE
      ======================================== */

      if (!code || !state) {
        return res.status(400).send(
          "Missing Google OAuth code or state",
        );
      }

      /* ========================================
         HANDLE GOOGLE CALLBACK
      ======================================== */

      await handleGoogleCallback(
        code,
        state,
      );

      /* ========================================
         REDIRECT TO FRONTEND
      ======================================== */

      return res.redirect(
        `${
          process.env.FRONTEND_URL ||
          "http://localhost:5173"
        }/dashboard/settings?googleAnalytics=connected`,
      );
    } catch (error) {
      console.error(
        "Google OAuth callback error:",
        error,
      );

      return res.redirect(
        `${
          process.env.FRONTEND_URL ||
          "http://localhost:5173"
        }/dashboard/settings?googleAnalytics=error`,
      );
    }
  };


/* =========================================================
   GOOGLE ANALYTICS STATUS
========================================================= */

export const getGoogleAnalyticsStatusController =
  async (
    req: AuthRequest,
    res: Response,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const status =
        await getGoogleAnalyticsStatus(
          req.user.userId,
        );

      return res.status(200).json({
        success: true,

        connected:
          status.connected,

        property:
          status.property,
      });
    } catch (error) {
      console.error(
        "Google Analytics status error:",
        error,
      );

      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to get Google Analytics status",
      });
    }
  };


/* =========================================================
   GET GA4 PROPERTIES
========================================================= */

export const getGA4PropertiesController =
  async (
    req: AuthRequest,
    res: Response,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const properties =
        await getGA4Properties(
          req.user.userId,
        );

      return res.status(200).json({
        success: true,
        data: properties,
      });
    } catch (error) {
      console.error(
        "GA4 properties error:",
        error,
      );

      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to retrieve GA4 properties",
      });
    }
  };


/* =========================================================
   SELECT GA4 PROPERTY
========================================================= */

export const selectGA4PropertyController =
  async (
    req: AuthRequest,
    res: Response,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      const {
        propertyId,
      } = req.body;

      if (
        !propertyId ||
        typeof propertyId !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "GA4 property ID is required",
        });
      }

      const result =
        await selectGA4Property(
          req.user.userId,
          propertyId,
        );

      return res.status(200).json({
        success: true,

        message:
          "Google Analytics property selected successfully",

        data: result,
      });
    } catch (error) {
      console.error(
        "Select GA4 property error:",
        error,
      );

      return res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to select GA4 property",
      });
    }
  };


/* =========================================================
   DISCONNECT GOOGLE ANALYTICS ACCOUNT
========================================================= */

export const disconnectGoogleAnalyticsAccountController =
  async (
    req: AuthRequest,
    res: Response,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      await disconnectGoogleAnalytics(
        req.user.userId,
      );

      return res.status(200).json({
        success: true,

        message:
          "Google Analytics disconnected successfully",
      });
    } catch (error) {
      console.error(
        "Disconnect Google Analytics error:",
        error,
      );

      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to disconnect Google Analytics",
      });
    }
  };


/* =========================================================
   GET WEBSITE GA4 REPORT
========================================================= */

export const getWebsiteGA4ReportController =
  async (
    req: AuthRequest,
    res: Response,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required",
        });
      }

      /* ========================================
         WEBSITE ID
      ======================================== */

      const websiteId =
        Number(
          req.params.websiteId,
        );

      if (
        !Number.isInteger(
          websiteId,
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid website ID",
        });
      }

      /* ========================================
         DATE RANGE
      ======================================== */

      const {
        startDate,
        endDate,
      } = req.query;

      if (
        typeof startDate !== "string" ||
        typeof endDate !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "startDate and endDate are required",
        });
      }

      /* ========================================
         GET REPORT
      ======================================== */

      const report =
        await getWebsiteGA4Report(
          req.user.userId,
          websiteId,
          startDate,
          endDate,
        );

      /* ========================================
         RESPONSE
      ======================================== */

      return res.status(200).json({
        success: true,

        message:
          "Google Analytics report retrieved successfully",

        data: report,
      });
    } catch (error) {
      console.error(
        "Google Analytics report error:",
        error,
      );

      return res.status(500).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to retrieve Google Analytics report",
      });
    }
  };
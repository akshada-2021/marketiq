import type {
  Request,
  Response,
} from "express";

import {
  getGoogleAuthorizationUrl,
  handleGoogleCallback,
  getGoogleAnalyticsStatus,
  getGA4Properties,
  selectGA4Property,
  disconnectGoogleAnalytics,
  getWebsiteGA4Report,
} from "../services/googleAnalyticsService";

import type {
  AuthRequest,
} from "../middleware/authMiddleware";

/* =========================================================
   CONNECT GOOGLE ANALYTICS
========================================================= */

export async function connectGoogleAnalyticsController(
  req: AuthRequest,
  res: Response,
) {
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
      "Connect Google Analytics error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to connect Google Analytics",
    });
  }
}

/* =========================================================
   GOOGLE CALLBACK
========================================================= */

export async function googleAnalyticsCallbackController(
  req: Request,
  res: Response,
) {
  const frontendUrl =
    process.env.FRONTEND_URL ||
    "http://localhost:5173";

  try {
    const code = req.query.code;
    const state = req.query.state;

    if (
      typeof code !== "string" ||
      !code
    ) {
      throw new Error(
        "Google authorization code is missing",
      );
    }

    if (
      typeof state !== "string" ||
      !state
    ) {
      throw new Error(
        "OAuth state is missing",
      );
    }

    await handleGoogleCallback(
      code,
      state,
    );

    return res.redirect(
      `${frontendUrl}/dashboard/settings?googleAnalytics=connected`,
    );
  } catch (error) {
    console.error(
      "Google Analytics callback error:",
      error,
    );

    const message =
      error instanceof Error
        ? error.message
        : "Google Analytics connection failed";

    return res.redirect(
      `${frontendUrl}/dashboard/settings?googleAnalytics=error&message=${encodeURIComponent(
        message,
      )}`,
    );
  }
}

/* =========================================================
   STATUS
========================================================= */

export async function getGoogleAnalyticsStatusController(
  req: AuthRequest,
  res: Response,
) {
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
      ...status,
    });
  } catch (error) {
    console.error(
      "GA status error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve Google Analytics status",
    });
  }
}

/* =========================================================
   PROPERTIES
========================================================= */

export async function getGA4PropertiesController(
  req: AuthRequest,
  res: Response,
) {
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
      "Get GA4 properties error:",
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
}

/* =========================================================
   SELECT PROPERTY
========================================================= */

export async function selectGA4PropertyController(
  req: AuthRequest,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { propertyId } = req.body;

    if (
      typeof propertyId !== "string" ||
      !propertyId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "propertyId is required",
      });
    }

    const result =
      await selectGA4Property(
        req.user.userId,
        propertyId.trim(),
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
}

/* =========================================================
   DISCONNECT
========================================================= */

export async function disconnectGoogleAnalyticsAccountController(
  req: AuthRequest,
  res: Response,
) {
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
}

/* =========================================================
   WEBSITE REPORT
========================================================= */

export async function getWebsiteGA4ReportController(
  req: AuthRequest,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const websiteId =
      Number(req.params.websiteId);

    const startDate =
      typeof req.query.startDate === "string"
        ? req.query.startDate
        : "";

    const endDate =
      typeof req.query.endDate === "string"
        ? req.query.endDate
        : "";

    if (
      !Number.isInteger(websiteId) ||
      websiteId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid website ID",
      });
    }

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message:
          "startDate and endDate are required",
      });
    }

    if (startDate > endDate) {
      return res.status(400).json({
        success: false,
        message:
          "startDate cannot be after endDate",
      });
    }

    const report =
      await getWebsiteGA4Report(
        req.user.userId,
        websiteId,
        startDate,
        endDate,
      );

    return res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    console.error(
      "Get GA4 report error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve Google Analytics report",
    });
  }
}
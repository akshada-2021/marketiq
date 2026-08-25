import type {
  Request,
  Response,
} from "express";

import {
  getGoogleAuthUrl,
  getGoogleTokens,
  getUserIdFromState,
  getGoogleAnalyticsProperties,
  getGoogleAnalyticsReport,
  refreshGoogleAccessToken,
  type GA4Property,
} from "../services/googleAnalyticsService";

import { prisma } from "../lib/prisma";

/* ========================================
   CONNECT GOOGLE ANALYTICS
======================================== */

export function connectGoogleAnalytics(
  req: Request,
  res: Response,
) {
  try {
    const userId =
      (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "User not authenticated",
      });
    }

    const authUrl =
      getGoogleAuthUrl(userId);

    return res.redirect(authUrl);
  } catch (error) {
    console.error(
      "Google Analytics connect error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to start Google Analytics connection",
    });
  }
}

/* ========================================
   TEMPORARY TEST CONNECT
======================================== */

export function connectGoogleAnalyticsTest(
  req: Request,
  res: Response,
) {
  try {
    const userId =
      Number(req.params.userId);

    if (
      !userId ||
      Number.isNaN(userId)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid user ID",
      });
    }

    const authUrl =
      getGoogleAuthUrl(userId);

    return res.redirect(authUrl);
  } catch (error) {
    console.error(
      "Google Analytics test connect error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to start Google Analytics test connection",
    });
  }
}

/* ========================================
   GOOGLE OAUTH CALLBACK
======================================== */

export async function googleAnalyticsCallback(
  req: Request,
  res: Response,
) {
  try {
    const code = req.query.code;
    const state = req.query.state;

    if (
      !code ||
      typeof code !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Google authorization code is missing",
      });
    }

    if (
      !state ||
      typeof state !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Google OAuth state is missing",
      });
    }

    const userId =
      getUserIdFromState(state);

    console.log(
      "Google OAuth userId:",
      userId,
    );

    const user =
      await prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    if (!user) {
      return res.status(404).json({
        success: false,
        message:
          "MarketIQ user not found",
      });
    }

    const tokens =
      await getGoogleTokens(code);

    console.log(
      "Access token received:",
      Boolean(tokens.access_token),
    );

    console.log(
      "Refresh token received:",
      Boolean(tokens.refresh_token),
    );

    if (!tokens.access_token) {
      return res.status(400).json({
        success: false,
        message:
          "Google did not return an access token",
      });
    }

    let expiresAt: Date | null = null;

    if (tokens.expiry_date) {
      expiresAt =
        new Date(tokens.expiry_date);
    }

    /* ========================================
       GET AVAILABLE PROPERTIES
    ======================================== */

    const properties: GA4Property[] =
      await getGoogleAnalyticsProperties(
        tokens.access_token,
      );

    console.log(
      "Google Analytics properties:",
      properties,
    );

    /* ========================================
       FIND PROPERTY 551454443
    ======================================== */

    const selectedProperty =
      properties.find(
        (
          property: GA4Property,
        ) =>
          property.propertyId ===
          "551454443",
      ) ??
      properties.find(
        (
          property: GA4Property,
        ) =>
          property.canEdit === true,
      ) ??
      properties[0];

    if (!selectedProperty) {
      return res.status(400).json({
        success: false,
        message:
          "No Google Analytics property was found for this Google account.",
      });
    }

    console.log(
      "Selected GA4 property:",
      selectedProperty,
    );

    /* ========================================
       SAVE CONNECTION
    ======================================== */

    const connection =
      await prisma.googleAnalyticsConnection.upsert(
        {
          where: {
            userId,
          },

          update: {
            accessToken:
              tokens.access_token,

            ...(tokens.refresh_token
              ? {
                  refreshToken:
                    tokens.refresh_token,
                }
              : {}),

            expiresAt,

            propertyId:
              selectedProperty.propertyId,

            propertyName:
              selectedProperty.propertyName,
          },

          create: {
            userId,

            accessToken:
              tokens.access_token,

            refreshToken:
              tokens.refresh_token ??
              null,

            expiresAt,

            propertyId:
              selectedProperty.propertyId,

            propertyName:
              selectedProperty.propertyName,
          },
        },
      );

    console.log(
      "Google Analytics connection saved:",
      connection.id,
    );

    return res.status(200).json({
      success: true,

      message:
        "Google Analytics connected successfully",

      connection: {
        id: connection.id,

        userId:
          connection.userId,

        propertyId:
          connection.propertyId,

        propertyName:
          connection.propertyName,

        hasAccessToken:
          Boolean(
            connection.accessToken,
          ),

        hasRefreshToken:
          Boolean(
            connection.refreshToken,
          ),

        expiresAt:
          connection.expiresAt,
      },
    });
  } catch (error) {
    console.error(
      "Google Analytics OAuth callback error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to connect Google Analytics",
    });
  }
}

/* ========================================
   GET GOOGLE ANALYTICS STATUS
======================================== */

export async function getGoogleAnalyticsStatusController(
  req: Request,
  res: Response,
) {
  try {
    const userId =
      (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "User not authenticated",
      });
    }

    const connection =
      await prisma.googleAnalyticsConnection.findUnique(
        {
          where: {
            userId,
          },
        },
      );

    if (!connection) {
      return res.status(200).json({
        success: true,
        connected: false,
      });
    }

    return res.status(200).json({
      success: true,

      connected: true,

      property: {
        id:
          connection.propertyId,

        name:
          connection.propertyName,
      },

      expiresAt:
        connection.expiresAt,
    });
  } catch (error) {
    console.error(
      "Get Google Analytics status error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to check Google Analytics connection",
    });
  }
}

/* ========================================
   GET GOOGLE ANALYTICS PROPERTIES
======================================== */

export async function getGoogleAnalyticsPropertiesController(
  req: Request,
  res: Response,
) {
  try {
    const userId =
      (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "User not authenticated",
      });
    }

    const connection =
      await prisma.googleAnalyticsConnection.findUnique(
        {
          where: {
            userId,
          },
        },
      );

    if (!connection) {
      return res.status(404).json({
        success: false,
        message:
          "Google Analytics is not connected",
      });
    }

    let accessToken =
      connection.accessToken;

    /* ========================================
       REFRESH TOKEN IF EXPIRED
    ======================================== */

    if (
      connection.expiresAt &&
      connection.expiresAt.getTime() <=
        Date.now()
    ) {
      if (!connection.refreshToken) {
        return res.status(401).json({
          success: false,
          message:
            "Google access token expired and no refresh token is available",
        });
      }

      console.log(
        "Google access token expired. Refreshing...",
      );

      const credentials =
        await refreshGoogleAccessToken(
          connection.refreshToken,
        );

      if (!credentials.access_token) {
        return res.status(401).json({
          success: false,
          message:
            "Unable to refresh Google access token",
        });
      }

      accessToken =
        credentials.access_token;

      const newExpiresAt =
        credentials.expiry_date
          ? new Date(
              credentials.expiry_date,
            )
          : null;

      await prisma.googleAnalyticsConnection.update(
        {
          where: {
            userId,
          },

          data: {
            accessToken,

            ...(newExpiresAt
              ? {
                  expiresAt:
                    newExpiresAt,
                }
              : {}),
          },
        },
      );
    }

    /* ========================================
       GET PROPERTIES
    ======================================== */

    const properties: GA4Property[] =
      await getGoogleAnalyticsProperties(
        accessToken,
      );

    return res.status(200).json({
      success: true,

      count:
        properties.length,

      properties,
    });
  } catch (error) {
    console.error(
      "Get Google Analytics properties error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve Google Analytics properties",
    });
  }
}

/* ========================================
   GET GOOGLE ANALYTICS REPORT
======================================== */

export async function getGoogleAnalyticsReportController(
  req: Request,
  res: Response,
) {
  try {
    const userId =
      (req as any).user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "User not authenticated",
      });
    }

    const propertyId =
      req.query.propertyId;

    const startDate =
      req.query.startDate;

    const endDate =
      req.query.endDate;

    if (
      !propertyId ||
      typeof propertyId !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Property ID is required",
      });
    }

    const connection =
      await prisma.googleAnalyticsConnection.findUnique(
        {
          where: {
            userId,
          },
        },
      );

    if (!connection) {
      return res.status(404).json({
        success: false,
        message:
          "Google Analytics is not connected",
      });
    }

    let accessToken =
      connection.accessToken;

    /* ========================================
       REFRESH ACCESS TOKEN
    ======================================== */

    if (
      connection.expiresAt &&
      connection.expiresAt.getTime() <=
        Date.now()
    ) {
      if (!connection.refreshToken) {
        return res.status(401).json({
          success: false,
          message:
            "Google access token expired and no refresh token is available",
        });
      }

      console.log(
        "Google access token expired. Refreshing...",
      );

      const credentials =
        await refreshGoogleAccessToken(
          connection.refreshToken,
        );

      if (!credentials.access_token) {
        return res.status(401).json({
          success: false,
          message:
            "Unable to refresh Google access token",
        });
      }

      accessToken =
        credentials.access_token;

      const newExpiresAt =
        credentials.expiry_date
          ? new Date(
              credentials.expiry_date,
            )
          : null;

      await prisma.googleAnalyticsConnection.update(
        {
          where: {
            userId,
          },

          data: {
            accessToken,

            ...(newExpiresAt
              ? {
                  expiresAt:
                    newExpiresAt,
                }
              : {}),
          },
        },
      );
    }

    /* ========================================
       DATE RANGE
    ======================================== */

    const reportStartDate =
      typeof startDate === "string" &&
      startDate.length > 0
        ? startDate
        : "30daysAgo";

    const reportEndDate =
      typeof endDate === "string" &&
      endDate.length > 0
        ? endDate
        : "today";

    console.log(
      "GA4 report request:",
      {
        userId,
        propertyId,
        startDate:
          reportStartDate,
        endDate:
          reportEndDate,
      },
    );

    /* ========================================
       GET GA4 REPORT
    ======================================== */

    const report =
      await getGoogleAnalyticsReport(
        accessToken,
        propertyId,
        reportStartDate,
        reportEndDate,
      );

    return res.status(200).json({
      success: true,

      propertyId,

      startDate:
        reportStartDate,

      endDate:
        reportEndDate,

      data: report,
    });
  } catch (error: any) {
    console.error(
      "Get Google Analytics report error:",
      error,
    );

    return res.status(500).json({
      success: false,

      message:
        "Failed to retrieve Google Analytics report",

      error:
        error?.message ||
        "Unknown error",
    });
  }
}
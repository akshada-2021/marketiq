import type {
  Response,
} from "express";

import type {
  AuthRequest,
} from "../middleware/authMiddleware";

import { prisma } from "../lib/prisma";

import {
  getGA4Properties,
} from "../services/googleAnalyticsService";

/* =========================================================
   GET USER WEBSITES
========================================================= */

export async function getUserWebsites(
  req: AuthRequest,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
      });
    }

    const websites =
      await prisma.website.findMany({
        where: {
          userId:
            req.user.userId,
        },

        orderBy: {
          updatedAt: "desc",
        },

        include: {
          analyses: {
            orderBy: {
              analyzedAt: "desc",
            },

            take: 1,

            select: {
              id: true,
              overallScore: true,
              analyzedAt: true,
            },
          },
        },
      });

    const data =
      websites.map(
        (website) => ({
          id: website.id,

          url: website.url,

          domain: website.domain,

          googleAnalyticsPropertyId:
            website.googleAnalyticsPropertyId,

          createdAt:
            website.createdAt,

          updatedAt:
            website.updatedAt,

          latestAnalysis:
            website.analyses[0]
              ? {
                  id:
                    website.analyses[0]
                      .id,

                  overallScore:
                    website.analyses[0]
                      .overallScore,

                  analyzedAt:
                    website.analyses[0]
                      .analyzedAt,
                }
              : null,
        }),
      );

    return res.status(200).json({
      success: true,

      message:
        "Websites retrieved successfully",

      data,
    });
  } catch (error) {
    console.error(
      "Get user websites error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve websites",
    });
  }
}

/* =========================================================
   CONNECT GA4 PROPERTY TO WEBSITE

   POST
   /api/websites/:websiteId/google-analytics
========================================================= */

export async function connectWebsiteGoogleAnalytics(
  req: AuthRequest,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
      });
    }

    const websiteId =
      Number(req.params.websiteId);

    const {
      propertyId,
    } = req.body;

    if (
      !Number.isInteger(websiteId) ||
      websiteId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid website ID",
      });
    }

    if (
      typeof propertyId !== "string" ||
      !propertyId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "propertyId is required",
      });
    }

    /* -------------------------------------------------------
       Verify website belongs to user
    ------------------------------------------------------- */

    const website =
      await prisma.website.findFirst({
        where: {
          id: websiteId,
          userId:
            req.user.userId,
        },
      });

    if (!website) {
      return res.status(404).json({
        success: false,
        message:
          "Website not found",
      });
    }

    /* -------------------------------------------------------
       Verify property belongs to connected
       Google account
    ------------------------------------------------------- */

    const properties =
      await getGA4Properties(
        req.user.userId,
      );

    const property =
      properties.find(
        (item) =>
          item.id ===
          propertyId.trim(),
      );

    if (!property) {
      return res.status(400).json({
        success: false,
        message:
          "The selected GA4 property is not accessible by your connected Google account",
      });
    }

    /* -------------------------------------------------------
       Save property to website
    ------------------------------------------------------- */

    const updated =
      await prisma.website.update({
        where: {
          id: websiteId,
        },

        data: {
          googleAnalyticsPropertyId:
            property.id,
        },
      });

    return res.status(200).json({
      success: true,

      message:
        "GA4 property connected to website successfully",

      data: {
        websiteId:
          updated.id,

        propertyId:
          updated.googleAnalyticsPropertyId,

        propertyName:
          property.name,
      },
    });
  } catch (error) {
    console.error(
      "Connect website GA4 error:",
      error,
    );

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to connect GA4 property to website",
    });
  }
}

/* =========================================================
   DISCONNECT GA4 PROPERTY

   DELETE
   /api/websites/:websiteId/google-analytics
========================================================= */

export async function disconnectWebsiteGoogleAnalytics(
  req: AuthRequest,
  res: Response,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required",
      });
    }

    const websiteId =
      Number(req.params.websiteId);

    if (
      !Number.isInteger(websiteId) ||
      websiteId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid website ID",
      });
    }

    const website =
      await prisma.website.findFirst({
        where: {
          id: websiteId,
          userId:
            req.user.userId,
        },
      });

    if (!website) {
      return res.status(404).json({
        success: false,
        message:
          "Website not found",
      });
    }

    await prisma.website.update({
      where: {
        id: websiteId,
      },

      data: {
        googleAnalyticsPropertyId:
          null,
      },
    });

    return res.status(200).json({
      success: true,

      message:
        "GA4 property disconnected from website successfully",
    });
  } catch (error) {
    console.error(
      "Disconnect website GA4 error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to disconnect GA4 property",
    });
  }
}
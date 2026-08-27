import type { Response } from "express";

import type { AuthRequest } from "../middleware/authMiddleware";

import { prisma } from "../lib/prisma";

/**
 * =========================================================
 * GET USER WEBSITES
 * =========================================================
 *
 * GET /api/websites
 *
 * Returns all websites belonging to the logged-in user.
 */
export const getUserWebsites = async (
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

    const websites = await prisma.website.findMany({
      where: {
        userId: req.user.userId,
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

    const data = websites.map((website) => ({
      id: website.id,

      url: website.url,

      domain: website.domain,

      googleAnalyticsPropertyId:
        website.googleAnalyticsPropertyId,

      createdAt: website.createdAt,

      updatedAt: website.updatedAt,

      latestAnalysis:
        website.analyses.length > 0
          ? website.analyses[0]
          : null,
    }));

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error(
      "Get user websites error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve websites",
    });
  }
};

/**
 * =========================================================
 * CONNECT GA4 PROPERTY TO WEBSITE
 * =========================================================
 *
 * POST
 * /api/websites/:websiteId/google-analytics
 *
 * Body:
 * {
 *   "propertyId": "551454443"
 * }
 */
export const connectPropertyToWebsite =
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

      const websiteId = Number(
        req.params.websiteId,
      );

      if (!Number.isInteger(websiteId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid website ID",
        });
      }

      const { propertyId } = req.body;

      if (
        !propertyId ||
        typeof propertyId !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "GA4 property ID is required",
        });
      }

      /**
       * Make sure the website belongs
       * to the logged-in user.
       */
      const website =
        await prisma.website.findFirst({
          where: {
            id: websiteId,
            userId: req.user.userId,
          },
        });

      if (!website) {
        return res.status(404).json({
          success: false,
          message: "Website not found",
        });
      }

      /**
       * Save GA4 property against this website.
       */
      const updatedWebsite =
        await prisma.website.update({
          where: {
            id: websiteId,
          },

          data: {
            googleAnalyticsPropertyId:
              propertyId,
          },
        });

      return res.status(200).json({
        success: true,

        message:
          "Google Analytics property connected successfully",

        data: {
          website: {
            id: updatedWebsite.id,

            url: updatedWebsite.url,

            domain: updatedWebsite.domain,

            googleAnalyticsPropertyId:
              updatedWebsite.googleAnalyticsPropertyId,
          },
        },
      });
    } catch (error) {
      console.error(
        "Connect GA4 property error:",
        error,
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to connect Google Analytics property",
      });
    }
  };

/**
 * =========================================================
 * DISCONNECT GA4 PROPERTY FROM WEBSITE
 * =========================================================
 *
 * DELETE
 * /api/websites/:websiteId/google-analytics
 */
export const disconnectPropertyFromWebsite =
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

      const websiteId = Number(
        req.params.websiteId,
      );

      if (!Number.isInteger(websiteId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid website ID",
        });
      }

      /**
       * Make sure this website belongs
       * to the logged-in user.
       */
      const website =
        await prisma.website.findFirst({
          where: {
            id: websiteId,
            userId: req.user.userId,
          },
        });

      if (!website) {
        return res.status(404).json({
          success: false,
          message: "Website not found",
        });
      }

      await prisma.website.update({
        where: {
          id: websiteId,
        },

        data: {
          googleAnalyticsPropertyId: null,
        },
      });

      return res.status(200).json({
        success: true,

        message:
          "Google Analytics property disconnected successfully",
      });
    } catch (error) {
      console.error(
        "Disconnect GA4 property error:",
        error,
      );

      return res.status(500).json({
        success: false,
        message:
          "Failed to disconnect Google Analytics property",
      });
    }
  };
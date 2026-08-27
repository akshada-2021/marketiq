import type { Response } from "express";

import type { AuthRequest } from "../middleware/authMiddleware";

import { prisma } from "../lib/prisma";

import {
  analyzeWebsiteContent,
} from "../services/websiteAnalyzerService";


export const analyzeWebsite = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    /* ========================================
       AUTHENTICATION
    ======================================== */

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }


    /* ========================================
       GET URL
    ======================================== */

    const { url } = req.body;


    /* ========================================
       VALIDATION
    ======================================== */

    if (
      !url ||
      typeof url !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Website URL is required",
      });
    }


    /* ========================================
       VALIDATE URL
    ======================================== */

    let websiteUrl: URL;

    try {
      websiteUrl =
        new URL(url.trim());
    } catch {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid website URL",
      });
    }


    /* ========================================
       VALIDATE PROTOCOL
    ======================================== */

    if (
      websiteUrl.protocol !== "http:" &&
      websiteUrl.protocol !== "https:"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Only HTTP and HTTPS URLs are supported",
      });
    }


    /* ========================================
       NORMALIZE URL
    ======================================== */

    const normalizedUrl =
      websiteUrl.href;

    const domain =
      websiteUrl.hostname;


    /* ========================================
       ANALYZE WEBSITE
    ======================================== */

    let analysis;

    try {
      analysis =
        await analyzeWebsiteContent(
          normalizedUrl,
        );
    } catch (error) {
      console.error(
        "Website fetch error:",
        error,
      );

      return res.status(400).json({
        success: false,
        message:
          "Unable to access this website. Please check the URL and make sure the website is publicly accessible.",
      });
    }


    /* ========================================
       FIND WEBSITE
    ======================================== */

    let website =
      await prisma.website.findFirst({
        where: {
          userId:
            req.user.userId,

          url:
            normalizedUrl,
        },
      });


    /* ========================================
       CREATE WEBSITE
    ======================================== */

    if (!website) {
      website =
        await prisma.website.create({
          data: {
            userId:
              req.user.userId,

            url:
              normalizedUrl,

            domain,
          },
        });
    }


    /* ========================================
       SAVE ANALYSIS
    ======================================== */

    const savedAnalysis =
      await prisma.websiteAnalysis.create({
        data: {
          websiteId:
            website.id,

          overallScore:
            analysis.scores.overall,

          seoScore:
            analysis.scores.seo,

          performanceScore:
            analysis.scores.performance,

          technicalScore:
            analysis.scores.technical,

          contentScore:
            analysis.scores.content,

          loadTime:
            analysis.loadTime,

          pageSize:
            analysis.pageSize,

          statusCode:
            analysis.statusCode,

          https:
            analysis.https,

          mobileFriendly:
            analysis.mobileFriendly,

          titlePresent:
            analysis.titlePresent,

          metaDescription:
            analysis.metaDescription,

          h1Present:
            analysis.h1Present,

          imageCount:
            analysis.imageCount,

          imagesWithoutAlt:
            analysis.imagesWithoutAlt,

          wordCount:
            analysis.wordCount,
        },
      });


    /* ========================================
       RESPONSE
    ======================================== */

    return res.status(200).json({
      success: true,

      message:
        "Website analyzed successfully",

      data: {
        website: {
          id:
            website.id,

          url:
            website.url,

          domain:
            website.domain,
        },

        analysis: {
          id:
            savedAnalysis.id,

          overallScore:
            savedAnalysis.overallScore,

          scores: {
            seo:
              savedAnalysis.seoScore,

            performance:
              savedAnalysis.performanceScore,

            technical:
              savedAnalysis.technicalScore,

            content:
              savedAnalysis.contentScore,
          },

          metrics: {
            statusCode:
              savedAnalysis.statusCode,

            loadTime:
              savedAnalysis.loadTime,

            pageSize:
              savedAnalysis.pageSize,

            https:
              savedAnalysis.https,

            mobileFriendly:
              savedAnalysis.mobileFriendly,

            titlePresent:
              savedAnalysis.titlePresent,

            metaDescription:
              savedAnalysis.metaDescription,

            h1Present:
              savedAnalysis.h1Present,

            imageCount:
              savedAnalysis.imageCount,

            imagesWithoutAlt:
              savedAnalysis.imagesWithoutAlt,

            wordCount:
              savedAnalysis.wordCount,
          },

          analyzedAt:
            savedAnalysis.analyzedAt,
        },
      },
    });

  } catch (error) {

    console.error(
      "Website analysis error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to analyze website",
    });
  }
};
import axios from "axios";
import * as cheerio from "cheerio";

export interface WebsiteAnalysisResult {
  url: string;

  statusCode: number;
  loadTime: number;
  pageSize: number;

  https: boolean;
  mobileFriendly: boolean;

  titlePresent: boolean;
  metaDescription: boolean;
  h1Present: boolean;

  imageCount: number;
  imagesWithoutAlt: number;
  wordCount: number;

  scores: {
    seo: number;
    performance: number;
    technical: number;
    content: number;
    overall: number;
  };
}

export async function analyzeWebsiteContent(
  url: string,
): Promise<WebsiteAnalysisResult> {
  const startTime = Date.now();

  const response = await axios.get(url, {
    timeout: 15000,

    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; MarketIQ Website Analyzer/1.0)",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },

    maxRedirects: 5,

    validateStatus: (status) =>
      status >= 200 && status < 400,
  });

  const endTime = Date.now();

  const loadTime =
    (endTime - startTime) / 1000;

  const html =
    typeof response.data === "string"
      ? response.data
      : "";

  const pageSize =
    Buffer.byteLength(html, "utf8");

  const $ = cheerio.load(html);

  /* ========================================
     SEO
  ======================================== */

  const title =
    $("title")
      .first()
      .text()
      .trim();

  const description =
    $('meta[name="description"]')
      .attr("content")
      ?.trim() || "";

  const h1Count = $("h1").length;

  const titlePresent =
    title.length > 0;

  const metaDescription =
    description.length > 0;

  const h1Present =
    h1Count > 0;

  /* ========================================
     IMAGES
  ======================================== */

  const imageCount =
    $("img").length;

  let imagesWithoutAlt = 0;

  $("img").each((_index, element) => {
    const alt =
      $(element).attr("alt");

    if (
      !alt ||
      alt.trim() === ""
    ) {
      imagesWithoutAlt++;
    }
  });

  /* ========================================
     CONTENT
  ======================================== */

  const bodyText =
    $("body")
      .text()
      .replace(/\s+/g, " ")
      .trim();

  const words =
    bodyText.length > 0
      ? bodyText.split(/\s+/)
      : [];

  const wordCount =
    words.length;

  /* ========================================
     TECHNICAL
  ======================================== */

  const https =
    url.startsWith("https://");

  const viewport =
    $('meta[name="viewport"]')
      .attr("content");

  const mobileFriendly =
    Boolean(viewport);

  /* ========================================
     SEO SCORE
  ======================================== */

  let seoScore = 0;

  if (titlePresent) {
    seoScore += 30;
  }

  if (metaDescription) {
    seoScore += 30;
  }

  if (h1Present) {
    seoScore += 20;
  }

  if (imageCount === 0) {
    seoScore += 10;
  } else if (
    imagesWithoutAlt === 0
  ) {
    seoScore += 20;
  } else {
    seoScore += 10;
  }

  seoScore = Math.min(
    seoScore,
    100,
  );

  /* ========================================
     PERFORMANCE SCORE
  ======================================== */

  let performanceScore = 100;

  if (loadTime > 1) {
    performanceScore -= 10;
  }

  if (loadTime > 2) {
    performanceScore -= 15;
  }

  if (loadTime > 3) {
    performanceScore -= 20;
  }

  if (loadTime > 5) {
    performanceScore -= 25;
  }

  if (pageSize > 500_000) {
    performanceScore -= 10;
  }

  if (pageSize > 1_000_000) {
    performanceScore -= 10;
  }

  if (pageSize > 2_000_000) {
    performanceScore -= 10;
  }

  performanceScore = Math.max(
    0,
    Math.min(
      performanceScore,
      100,
    ),
  );

  /* ========================================
     TECHNICAL SCORE
  ======================================== */

  let technicalScore = 0;

  if (
    response.status >= 200 &&
    response.status < 300
  ) {
    technicalScore += 40;
  }

  if (https) {
    technicalScore += 30;
  }

  if (mobileFriendly) {
    technicalScore += 30;
  }

  technicalScore = Math.min(
    technicalScore,
    100,
  );

  /* ========================================
     CONTENT SCORE
  ======================================== */

  let contentScore = 0;

  if (wordCount >= 300) {
    contentScore += 40;
  } else if (wordCount >= 150) {
    contentScore += 25;
  } else if (wordCount > 0) {
    contentScore += 10;
  }

  if (h1Present) {
    contentScore += 20;
  }

  const headingCount =
    $("h1, h2, h3").length;

  if (headingCount >= 3) {
    contentScore += 20;
  } else if (headingCount > 0) {
    contentScore += 10;
  }

  if (
    imageCount === 0 ||
    imagesWithoutAlt === 0
  ) {
    contentScore += 20;
  }

  contentScore = Math.min(
    contentScore,
    100,
  );

  /* ========================================
     OVERALL SCORE
  ======================================== */

  const overall =
    Math.round(
      (
        seoScore +
        performanceScore +
        technicalScore +
        contentScore
      ) / 4,
    );

  /* ========================================
     RESULT
  ======================================== */

  return {
    url,

    statusCode:
      response.status,

    loadTime,

    pageSize,

    https,

    mobileFriendly,

    titlePresent,

    metaDescription,

    h1Present,

    imageCount,

    imagesWithoutAlt,

    wordCount,

    scores: {
      seo: seoScore,
      performance:
        performanceScore,
      technical:
        technicalScore,
      content:
        contentScore,
      overall,
    },
  };
}
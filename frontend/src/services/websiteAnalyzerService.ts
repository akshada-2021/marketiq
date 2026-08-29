import axios from "axios";

/* =========================================================
   API URL
========================================================= */

const RAW_API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

/*
 * Prevent:
 * /api/api/website-analyzer/analyze
 *
 * This works whether VITE_API_URL is:
 * http://localhost:5000
 * or
 * http://localhost:5000/api
 */
const API_URL = RAW_API_URL.replace(/\/+$/, "").replace(
  /\/api$/,
  "",
);

/* =========================================================
   TYPES
========================================================= */

export interface WebsiteAnalysisMetrics {
  statusCode: number | null;
  loadTime: number | null;
  pageSize: number | null;
  https: boolean | null;
  mobileFriendly: boolean | null;
  titlePresent: boolean | null;
  metaDescription: boolean | null;
  h1Present: boolean | null;
  imageCount: number | null;
  imagesWithoutAlt: number | null;
  wordCount: number | null;
}

export interface WebsiteAnalysisScores {
  seo: number;
  performance: number;
  technical: number;
  content: number;
}

export interface WebsiteAnalysis {
  id: number;
  overallScore: number;
  scores: WebsiteAnalysisScores;
  metrics: WebsiteAnalysisMetrics;
  analyzedAt: string;
}

export interface AnalyzedWebsite {
  id: number;
  url: string;
  domain: string;
}

export interface WebsiteAnalysisResponse {
  success: boolean;
  message: string;
  data?: {
    website: AnalyzedWebsite;
    analysis: WebsiteAnalysis;
  };
}

/* =========================================================
   AUTH TOKEN
========================================================= */

function getAuthToken(): string | null {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

/* =========================================================
   ANALYZE WEBSITE
========================================================= */

export async function analyzeWebsite(
  url: string,
): Promise<WebsiteAnalysisResponse> {
  const token = getAuthToken();

  if (!token) {
    throw new Error(
      "Authentication required. Please login again.",
    );
  }

  try {
    const response =
      await axios.post<WebsiteAnalysisResponse>(
        `${API_URL}/api/website-analyzer/analyze`,
        {
          url,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

    return response.data;
  } catch (error: unknown) {
    console.error(
      "Website analyzer API error:",
      error,
    );

    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        throw new Error(
          "Your session has expired. Please login again.",
        );
      }

      if (error.response?.status === 400) {
        throw new Error(
          error.response.data?.message ||
            "Unable to analyze this website. Please check the URL.",
        );
      }

      if (error.response?.data?.message) {
        throw new Error(
          error.response.data.message,
        );
      }

      if (!error.response) {
        throw new Error(
          "Unable to connect to the MarketIQ backend.",
        );
      }
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error(
      "Failed to analyze website.",
    );
  }
}
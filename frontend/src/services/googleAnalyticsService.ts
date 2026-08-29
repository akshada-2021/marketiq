import axios from "axios";

/* =========================================================
   API URL
========================================================= */

const RAW_API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

/*
 * Prevent duplicate /api:
 *
 * http://localhost:5000
 * http://localhost:5000/api
 *
 * Both become:
 *
 * http://localhost:5000
 */
const API_URL = RAW_API_URL.replace(/\/+$/, "").replace(
  /\/api$/,
  "",
);

/* =========================================================
   TYPES
========================================================= */

export interface Website {
  id: number;
  url: string;
  domain: string;

  googleAnalyticsPropertyId:
    | string
    | null;

  createdAt: string;
  updatedAt: string;

  latestAnalysis:
    | {
        id: number;
        overallScore: number;
        analyzedAt: string;
      }
    | null;
}

export interface GA4Property {
  id: string;
  name: string;
  accountName?: string;
  accountId?: string;
}

export interface GA4ReportRow {
  date: string;
  activeUsers: number;
  newUsers: number;
  sessions: number;
  screenPageViews: number;
}

export interface GA4Report {
  propertyId: string;

  startDate: string;
  endDate: string;

  totals: {
    activeUsers: number;
    newUsers: number;
    sessions: number;
    screenPageViews: number;
    bounceRate: number;
    averageSessionDuration: number;
  };

  rows: GA4ReportRow[];
}

export interface GA4StatusResponse {
  success: boolean;
  connected: boolean;

  property:
    | {
        id: string;
        name: string;
      }
    | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

/* =========================================================
   TOKEN
========================================================= */

function getAuthToken(): string | null {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

/* =========================================================
   HEADERS
========================================================= */

function getHeaders(): {
  Authorization: string;
  "Content-Type": string;
} {
  const token = getAuthToken();

  if (!token) {
    throw new Error(
      "Authentication required. Please login again.",
    );
  }

  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

/* =========================================================
   COMMON ERROR HANDLER
========================================================= */

function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return "Your session has expired. Please login again.";
    }

    const message =
      error.response?.data?.message;

    if (
      typeof message === "string" &&
      message.trim()
    ) {
      return message;
    }

    if (!error.response) {
      return "Unable to connect to the MarketIQ backend.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

/* =========================================================
   GET WEBSITES
========================================================= */

export async function getUserWebsites(): Promise<
  Website[]
> {
  try {
    const response =
      await axios.get<
        ApiResponse<Website[]>
      >(
        `${API_URL}/api/websites`,
        {
          headers: getHeaders(),
        },
      );

    return response.data.data || [];
  } catch (error: unknown) {
    console.error(
      "Get websites error:",
      error,
    );

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("accessToken");
      localStorage.removeItem("authToken");
    }

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to retrieve websites.",
      ),
    );
  }
}

/* =========================================================
   GOOGLE ANALYTICS STATUS
========================================================= */

export async function getGoogleAnalyticsStatus(): Promise<
  GA4StatusResponse
> {
  try {
    const response =
      await axios.get<GA4StatusResponse>(
        `${API_URL}/api/google-analytics/status`,
        {
          headers: getHeaders(),
        },
      );

    return response.data;
  } catch (error: unknown) {
    console.error(
      "GA status error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to retrieve Google Analytics status.",
      ),
    );
  }
}

/* =========================================================
   CONNECT GOOGLE ANALYTICS
========================================================= */

export async function connectGoogleAnalytics(): Promise<void> {
  try {
    const response =
      await axios.get<{
        success: boolean;
        data?: {
          url: string;
        };
        message?: string;
      }>(
        `${API_URL}/api/google-analytics/connect-url`,
        {
          headers: getHeaders(),
        },
      );

    const authorizationUrl =
      response.data.data?.url;

    if (
      !authorizationUrl ||
      typeof authorizationUrl !== "string"
    ) {
      throw new Error(
        response.data.message ||
          "Google Analytics authorization URL was not returned.",
      );
    }

    /*
     * Redirect the browser to Google's OAuth page.
     */
    window.location.assign(
      authorizationUrl,
    );
  } catch (error: unknown) {
    console.error(
      "Google Analytics connect error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Unable to connect Google Analytics.",
      ),
    );
  }
}

/* =========================================================
   GET GA4 PROPERTIES
========================================================= */

export async function getGA4Properties(): Promise<
  GA4Property[]
> {
  try {
    const response =
      await axios.get<
        ApiResponse<GA4Property[]>
      >(
        `${API_URL}/api/google-analytics/properties`,
        {
          headers: getHeaders(),
        },
      );

    return response.data.data || [];
  } catch (error: unknown) {
    console.error(
      "Get GA4 properties error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to retrieve Google Analytics properties.",
      ),
    );
  }
}

/* =========================================================
   SELECT GA4 PROPERTY
========================================================= */

export async function selectGA4Property(
  propertyId: string,
): Promise<boolean> {
  if (!propertyId.trim()) {
    throw new Error(
      "Google Analytics property ID is required.",
    );
  }

  try {
    const response =
      await axios.post<
        ApiResponse<unknown>
      >(
        `${API_URL}/api/google-analytics/property`,
        {
          propertyId,
        },
        {
          headers: getHeaders(),
        },
      );

    if (response.data.success === false) {
      throw new Error(
        response.data.message ||
          "Failed to select Google Analytics property.",
      );
    }

    return true;
  } catch (error: unknown) {
    console.error(
      "Select GA4 property error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to select Google Analytics property.",
      ),
    );
  }
}

/* =========================================================
   DISCONNECT GOOGLE ANALYTICS
========================================================= */

export async function disconnectGoogleAnalytics(): Promise<boolean> {
  try {
    const response =
      await axios.post<
        ApiResponse<unknown>
      >(
        `${API_URL}/api/google-analytics/disconnect`,
        {},
        {
          headers: getHeaders(),
        },
      );

    if (response.data.success === false) {
      throw new Error(
        response.data.message ||
          "Failed to disconnect Google Analytics.",
      );
    }

    return true;
  } catch (error: unknown) {
    console.error(
      "Disconnect Google Analytics error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to disconnect Google Analytics.",
      ),
    );
  }
}

/* =========================================================
   CONNECT PROPERTY TO WEBSITE
========================================================= */

export async function connectPropertyToWebsite(
  websiteId: number,
  propertyId: string,
): Promise<boolean> {
  if (!websiteId) {
    throw new Error(
      "Website ID is required.",
    );
  }

  if (!propertyId.trim()) {
    throw new Error(
      "Google Analytics property ID is required.",
    );
  }

  try {
    const response =
      await axios.post<
        ApiResponse<unknown>
      >(
        `${API_URL}/api/websites/${websiteId}/google-analytics`,
        {
          propertyId,
        },
        {
          headers: getHeaders(),
        },
      );

    if (response.data.success === false) {
      throw new Error(
        response.data.message ||
          "Failed to connect GA4 property to website.",
      );
    }

    return true;
  } catch (error: unknown) {
    console.error(
      "Connect property to website error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to connect GA4 property to website.",
      ),
    );
  }
}

/* =========================================================
   DISCONNECT PROPERTY FROM WEBSITE
========================================================= */

export async function disconnectPropertyFromWebsite(
  websiteId: number,
): Promise<boolean> {
  if (!websiteId) {
    throw new Error(
      "Website ID is required.",
    );
  }

  try {
    const response =
      await axios.delete<
        ApiResponse<unknown>
      >(
        `${API_URL}/api/websites/${websiteId}/google-analytics`,
        {
          headers: getHeaders(),
        },
      );

    if (response.data.success === false) {
      throw new Error(
        response.data.message ||
          "Failed to disconnect GA4 property from website.",
      );
    }

    return true;
  } catch (error: unknown) {
    console.error(
      "Disconnect website property error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to disconnect GA4 property from website.",
      ),
    );
  }
}

/* =========================================================
   GET WEBSITE GA4 REPORT
========================================================= */

export async function getGA4WebsiteReport(
  websiteId: number,
  startDate: string,
  endDate: string,
): Promise<GA4Report> {
  if (!websiteId) {
    throw new Error(
      "Website ID is required.",
    );
  }

  if (!startDate || !endDate) {
    throw new Error(
      "Start date and end date are required.",
    );
  }

  try {
    const response =
      await axios.get<
        ApiResponse<GA4Report>
      >(
        `${API_URL}/api/google-analytics/report/${websiteId}`,
        {
          params: {
            startDate,
            endDate,
          },
          headers: getHeaders(),
        },
      );

    if (!response.data.data) {
      throw new Error(
        response.data.message ||
          "Google Analytics report was not returned.",
      );
    }

    return response.data.data;
  } catch (error: unknown) {
    console.error(
      "Get GA4 website report error:",
      error,
    );

    throw new Error(
      getApiErrorMessage(
        error,
        "Failed to retrieve Google Analytics report.",
      ),
    );
  }
}
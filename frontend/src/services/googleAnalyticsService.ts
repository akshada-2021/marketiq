const API_BASE_URL = "http://localhost:5000/api";

/**
 * =========================================================
 * TYPES
 * =========================================================
 */

export interface Website {
  id: number;
  url: string;
  domain: string;

  googleAnalyticsPropertyId: string | null;

  createdAt: string;
  updatedAt: string;

  latestAnalysis: {
    id: number;
    overallScore: number;
    analyzedAt: string;
  } | null;
}

export interface WebsitesResponse {
  success: boolean;
  data: Website[];
  message?: string;
}

export interface ConnectPropertyResponse {
  success: boolean;
  message: string;

  data?: {
    website: {
      id: number;
      url: string;
      domain: string;
      googleAnalyticsPropertyId: string | null;
    };
  };
}

export interface GA4Property {
  id: string;
  name: string;
  accountName?: string;
  accountId?: string;
}

export interface GA4StatusResponse {
  success: boolean;
  connected: boolean;

  property?: {
    id: string;
    name: string;
  } | null;

  message?: string;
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

  rows: Array<{
    date: string;
    activeUsers: number;
    newUsers: number;
    sessions: number;
    screenPageViews: number;
  }>;
}

export interface GA4ReportResponse {
  success: boolean;
  message?: string;
  data?: GA4Report;
}

/**
 * =========================================================
 * TOKEN
 * =========================================================
 */

function getToken(): string | null {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("authToken")
  );
}

/**
 * =========================================================
 * HEADERS
 * =========================================================
 */

function getHeaders(): HeadersInit {
  const token = getToken();

  return {
    "Content-Type": "application/json",

    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

/**
 * =========================================================
 * GET USER WEBSITES
 * =========================================================
 */

export async function getUserWebsites(): Promise<Website[]> {
  const response = await fetch(`${API_BASE_URL}/websites`, {
    method: "GET",
    headers: getHeaders(),
  });

  const data: WebsitesResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Failed to retrieve websites",
    );
  }

  return data.data;
}

/**
 * =========================================================
 * CONNECT GA4 PROPERTY TO WEBSITE
 * =========================================================
 */

export async function connectPropertyToWebsite(
  websiteId: number,
  propertyId: string,
): Promise<ConnectPropertyResponse> {
  const response = await fetch(
    `${API_BASE_URL}/websites/${websiteId}/google-analytics`,
    {
      method: "POST",
      headers: getHeaders(),

      body: JSON.stringify({
        propertyId,
      }),
    },
  );

  const data: ConnectPropertyResponse =
    await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message ||
        "Failed to connect Google Analytics property",
    );
  }

  return data;
}

/**
 * =========================================================
 * DISCONNECT GA4 PROPERTY FROM WEBSITE
 * =========================================================
 */

export async function disconnectPropertyFromWebsite(
  websiteId: number,
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/websites/${websiteId}/google-analytics`,
    {
      method: "DELETE",
      headers: getHeaders(),
    },
  );

  const data: {
    success: boolean;
    message?: string;
  } = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message ||
        "Failed to disconnect Google Analytics property",
    );
  }
}

/**
 * =========================================================
 * GET GA4 WEBSITE REPORT
 *
 * IMPORTANT:
 * Overview.tsx uses this function.
 * =========================================================
 */

export async function getGA4WebsiteReport(
  websiteId: number,
  startDate: string,
  endDate: string,
): Promise<GA4Report> {
  const params = new URLSearchParams({
    startDate,
    endDate,
  });

  const response = await fetch(
    `${API_BASE_URL}/google-analytics/report/${websiteId}?${params.toString()}`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  const data: GA4ReportResponse =
    await response.json();

  if (!response.ok || !data.success || !data.data) {
    throw new Error(
      data.message ||
        "Failed to retrieve Google Analytics report",
    );
  }

  return data.data;
}

/**
 * =========================================================
 * GET GOOGLE ANALYTICS STATUS
 * =========================================================
 */

export async function getGoogleAnalyticsStatus(): Promise<GA4StatusResponse> {
  const response = await fetch(
    `${API_BASE_URL}/google-analytics/status`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  const data: GA4StatusResponse =
    await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message ||
        "Failed to retrieve Google Analytics status",
    );
  }

  return data;
}

/**
 * =========================================================
 * CONNECT GOOGLE ANALYTICS ACCOUNT
 * =========================================================
 */

export function connectGoogleAnalytics(): void {
  window.location.href =
    `${API_BASE_URL}/google-analytics/connect`;
}

/**
 * =========================================================
 * DISCONNECT GOOGLE ANALYTICS ACCOUNT
 * =========================================================
 */

export async function disconnectGoogleAnalytics(): Promise<boolean> {
  const response = await fetch(
    `${API_BASE_URL}/google-analytics/disconnect`,
    {
      method: "POST",
      headers: getHeaders(),
    },
  );

  const data: {
    success: boolean;
    message?: string;
  } = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message ||
        "Failed to disconnect Google Analytics",
    );
  }

  return true;
}

/**
 * =========================================================
 * GET GA4 PROPERTIES
 * =========================================================
 */

export async function getGA4Properties(): Promise<GA4Property[]> {
  const response = await fetch(
    `${API_BASE_URL}/google-analytics/properties`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  const data: {
    success: boolean;
    message?: string;
    data?: GA4Property[];
    properties?: GA4Property[];
  } = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message ||
        "Failed to retrieve Google Analytics properties",
    );
  }

  return data.data || data.properties || [];
}

/**
 * =========================================================
 * SELECT GA4 PROPERTY
 * =========================================================
 */

export async function selectGA4Property(
  propertyId: string,
): Promise<boolean> {
  const response = await fetch(
    `${API_BASE_URL}/google-analytics/property`,
    {
      method: "POST",
      headers: getHeaders(),

      body: JSON.stringify({
        propertyId,
      }),
    },
  );

  const data: {
    success: boolean;
    message?: string;
  } = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message ||
        "Failed to select Google Analytics property",
    );
  }

  return true;
}
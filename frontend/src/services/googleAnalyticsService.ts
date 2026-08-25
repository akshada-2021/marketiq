const API_BASE_URL = "http://localhost:5000/api";

export type GA4Row = {
  dimensionValues?: Array<{
    value?: string;
  }>;
  metricValues?: Array<{
    value?: string;
  }>;
};

export type GA4Report = {
  success: boolean;
  propertyId: string;
  startDate: string;
  endDate: string;
  data?: {
    dimensionHeaders?: Array<{
      name?: string;
    }>;
    metricHeaders?: Array<{
      name?: string;
      type?: string;
    }>;
    rows?: GA4Row[];
    rowCount?: number;
  };
  message?: string;
  error?: string;
};

/* ========================================
   GET STORED JWT TOKEN
======================================== */

function getToken(): string {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error(
      "You are not logged in. Please log in again."
    );
  }

  return token;
}

/* ========================================
   GET GOOGLE ANALYTICS REPORT
======================================== */

export async function getGoogleAnalyticsReport(
  propertyId: string,
  startDate: string,
  endDate: string
): Promise<GA4Report> {
  const token = getToken();

  const params = new URLSearchParams({
    propertyId,
    startDate,
    endDate,
  });

  const response = await fetch(
    `${API_BASE_URL}/google-analytics/report?${params.toString()}`,
    {
      method: "GET",

      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        result.error ||
        "Failed to retrieve Google Analytics report"
    );
  }

  return result;
}

/* ========================================
   GET AVAILABLE GOOGLE ANALYTICS PROPERTIES
======================================== */

export async function getGoogleAnalyticsProperties() {
  const token = getToken();

  const response = await fetch(
    `${API_BASE_URL}/google-analytics/properties`,
    {
      method: "GET",

      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "Failed to retrieve Google Analytics properties"
    );
  }

  return result;
}
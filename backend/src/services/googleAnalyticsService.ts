import { google } from "googleapis";

/* ========================================
   ENVIRONMENT VARIABLES
======================================== */

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = process.env.GOOGLE_REDIRECT_URI;

if (!clientId) {
  throw new Error("GOOGLE_CLIENT_ID is missing from .env");
}

if (!clientSecret) {
  throw new Error("GOOGLE_CLIENT_SECRET is missing from .env");
}

if (!redirectUri) {
  throw new Error("GOOGLE_REDIRECT_URI is missing from .env");
}

/* ========================================
   TYPES
======================================== */

export type GA4Property = {
  propertyId: string;
  propertyName: string;
  propertyType: string | null;
  accountId: string | null;
  accountName: string | null;
  canEdit: boolean | null;
};

type GoogleAccountSummary = {
  name?: string;
  account?: string;
  displayName?: string;

  propertySummaries?: GooglePropertySummary[];
};

type GooglePropertySummary = {
  property?: string;
  displayName?: string;
  propertyType?: string;
  parent?: string;
  canEdit?: boolean;
};

type GoogleAccountSummariesResponse = {
  accountSummaries?: GoogleAccountSummary[];
};

/* ========================================
   GOOGLE OAUTH CLIENT
======================================== */

export const oauth2Client =
  new google.auth.OAuth2(
    clientId,
    clientSecret,
    redirectUri,
  );

/* ========================================
   GOOGLE ANALYTICS SCOPES
======================================== */

export const GOOGLE_ANALYTICS_SCOPES = [
  "https://www.googleapis.com/auth/analytics.readonly",
];

/* ========================================
   CREATE GOOGLE AUTH URL
======================================== */

export function getGoogleAuthUrl(
  userId: number,
): string {
  return oauth2Client.generateAuthUrl({
    access_type: "offline",

    scope: GOOGLE_ANALYTICS_SCOPES,

    prompt: "consent",

    state: String(userId),
  });
}

/* ========================================
   GET USER ID FROM OAUTH STATE
======================================== */

export function getUserIdFromState(
  state: string,
): number {
  const userId = Number(state);

  if (
    !Number.isInteger(userId) ||
    userId <= 0
  ) {
    throw new Error(
      "Invalid Google OAuth state",
    );
  }

  return userId;
}

/* ========================================
   EXCHANGE AUTHORIZATION CODE FOR TOKENS
======================================== */

export async function getGoogleTokens(
  code: string,
) {
  const { tokens } =
    await oauth2Client.getToken(code);

  return tokens;
}

/* ========================================
   CREATE AUTHENTICATED GOOGLE CLIENT
======================================== */

export function createGoogleOAuthClient(
  accessToken: string,
  refreshToken?: string | null,
) {
  const client =
    new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri,
    );

  client.setCredentials({
    access_token: accessToken,

    ...(refreshToken
      ? {
          refresh_token: refreshToken,
        }
      : {}),
  });

  return client;
}

/* ========================================
   REFRESH GOOGLE ACCESS TOKEN
======================================== */

export async function refreshGoogleAccessToken(
  refreshToken: string,
) {
  const client =
    new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri,
    );

  client.setCredentials({
    refresh_token: refreshToken,
  });

  const { credentials } =
    await client.refreshAccessToken();

  return credentials;
}

/* ========================================
   GET GOOGLE ANALYTICS PROPERTIES
======================================== */

export async function getGoogleAnalyticsProperties(
  accessToken: string,
): Promise<GA4Property[]> {
  const client =
    createGoogleOAuthClient(
      accessToken,
    );

  const response =
    await client.request<GoogleAccountSummariesResponse>(
      {
        url:
          "https://analyticsadmin.googleapis.com/v1alpha/accountSummaries",

        method: "GET",
      },
    );

  const accountSummaries =
    response.data.accountSummaries ?? [];

  const properties: GA4Property[] = [];

  for (
    const account of accountSummaries
  ) {
    const accountId =
      account.account
        ?.replace(
          "accounts/",
          "",
        ) ?? null;

    const accountName =
      account.displayName ?? null;

    const propertySummaries =
      account.propertySummaries ?? [];

    for (
      const property of propertySummaries
    ) {
      const propertyId =
        property.property
          ?.replace(
            "properties/",
            "",
          ) ?? null;

      if (!propertyId) {
        continue;
      }

      const propertyData: GA4Property = {
        propertyId,

        propertyName:
          property.displayName ??
          `Property ${propertyId}`,

        propertyType:
          property.propertyType ??
          null,

        accountId,

        accountName,

        canEdit:
          property.canEdit ??
          null,
      };

      properties.push(propertyData);
    }
  }

  return properties;
}

/* ========================================
   GET GOOGLE ANALYTICS REPORT
======================================== */

export async function getGoogleAnalyticsReport(
  accessToken: string,
  propertyId: string,
  startDate: string = "30daysAgo",
  endDate: string = "today",
) {
  const url =
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`;

  const requestBody = {
    dateRanges: [
      {
        startDate,
        endDate,
      },
    ],

    dimensions: [
      {
        name: "date",
      },
    ],

    metrics: [
      {
        name: "totalUsers",
      },
      {
        name: "sessions",
      },
      {
        name: "screenPageViews",
      },
      {
        name: "engagementRate",
      },
      {
        name: "averageSessionDuration",
      },
    ],
  };

  const response = await fetch(
    url,
    {
      method: "POST",

      headers: {
        Authorization:
          `Bearer ${accessToken}`,

        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(
        requestBody,
      ),
    },
  );

  const responseData =
    await response.json();

  if (!response.ok) {
    console.error(
      "Google Analytics Data API error:",
      responseData,
    );

    throw new Error(
      responseData?.error?.message ||
        "Google Analytics Data API request failed",
    );
  }

  return responseData;
}
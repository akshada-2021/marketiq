import { google } from "googleapis";
import jwt from "jsonwebtoken";

import { prisma } from "../lib/prisma";

/* =========================================================
   ENVIRONMENT
========================================================= */

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID;

const GOOGLE_CLIENT_SECRET =
  process.env.GOOGLE_CLIENT_SECRET;

const GOOGLE_REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI;

const JWT_SECRET =
  process.env.JWT_SECRET;

/* =========================================================
   VALIDATION
========================================================= */

if (!GOOGLE_CLIENT_ID) {
  console.warn(
    "WARNING: GOOGLE_CLIENT_ID is not configured",
  );
}

if (!GOOGLE_CLIENT_SECRET) {
  console.warn(
    "WARNING: GOOGLE_CLIENT_SECRET is not configured",
  );
}

if (!GOOGLE_REDIRECT_URI) {
  console.warn(
    "WARNING: GOOGLE_REDIRECT_URI is not configured",
  );
}

if (!JWT_SECRET) {
  console.warn(
    "WARNING: JWT_SECRET is not configured",
  );
}

/* =========================================================
   GOOGLE OAUTH SCOPES
========================================================= */

export const GOOGLE_ANALYTICS_SCOPES = [
  "https://www.googleapis.com/auth/analytics.readonly",
];

/*
 * analytics.readonly allows the application to read
 * Google Analytics data and is sufficient for:
 *
 * - listing accessible GA4 accounts/properties
 * - reading GA4 reports
 *
 * Google documents analytics.readonly for both the
 * Analytics Admin API and Analytics Data API.
 */

/* =========================================================
   TYPES
========================================================= */

export interface GA4Property {
  id: string;
  name: string;
  accountName?: string;
  accountId?: string;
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

interface OAuthState {
  userId: number;
  nonce: string;
}

/* =========================================================
   CREATE OAUTH CLIENT
========================================================= */

function createOAuthClient() {
  if (
    !GOOGLE_CLIENT_ID ||
    !GOOGLE_CLIENT_SECRET ||
    !GOOGLE_REDIRECT_URI
  ) {
    throw new Error(
      "Google OAuth environment variables are not configured",
    );
  }

  return new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI,
  );
}

/* =========================================================
   CREATE OAUTH STATE
========================================================= */

function createOAuthState(
  userId: number,
): string {
  if (!JWT_SECRET) {
    throw new Error(
      "JWT_SECRET is not configured",
    );
  }

  const state: OAuthState = {
    userId,

    nonce:
      `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`,
  };

  return jwt.sign(
    state,
    JWT_SECRET,
    {
      expiresIn: "10m",
    },
  );
}

/* =========================================================
   VERIFY OAUTH STATE
========================================================= */

function verifyOAuthState(
  state: string,
): OAuthState {
  if (!JWT_SECRET) {
    throw new Error(
      "JWT_SECRET is not configured",
    );
  }

  return jwt.verify(
    state,
    JWT_SECRET,
  ) as OAuthState;
}

/* =========================================================
   CREATE GOOGLE AUTHORIZATION URL
========================================================= */

export function getGoogleAuthorizationUrl(
  userId: number,
): string {
  const oauth2Client =
    createOAuthClient();

  const state =
    createOAuthState(userId);

  return oauth2Client.generateAuthUrl({
    access_type: "offline",

    prompt: "consent",

    include_granted_scopes: true,

    scope:
      GOOGLE_ANALYTICS_SCOPES,

    state,
  });
}

/* =========================================================
   HANDLE GOOGLE CALLBACK
========================================================= */

export async function handleGoogleCallback(
  code: string,
  state: string,
) {
  const decodedState =
    verifyOAuthState(state);

  const userId =
    Number(decodedState.userId);

  if (
    !Number.isInteger(userId) ||
    userId <= 0
  ) {
    throw new Error(
      "Invalid OAuth user",
    );
  }

  const oauth2Client =
    createOAuthClient();

  const { tokens } =
    await oauth2Client.getToken(
      code,
    );

  if (!tokens.access_token) {
    throw new Error(
      "Google did not return an access token",
    );
  }

  /*
   * Google normally returns a refresh token
   * during the first offline authorization.
   *
   * If the user already authorized the app,
   * Google may not send a new refresh token.
   *
   * Therefore preserve an existing refresh token.
   */

  const existingConnection =
    await prisma.googleAnalyticsConnection.findUnique(
      {
        where: {
          userId,
        },
      },
    );

  const refreshToken =
    tokens.refresh_token ||
    existingConnection?.refreshToken ||
    null;

  if (!refreshToken) {
    throw new Error(
      "Google did not return a refresh token. Please revoke MarketIQ access in Google and connect again.",
    );
  }

  oauth2Client.setCredentials({
    access_token:
      tokens.access_token,

    refresh_token:
      refreshToken,
  });

  /*
   * Get the Google account email/name.
   *
   * This is optional, but it confirms the OAuth
   * connection successfully.
   */

  let googleEmail:
    string | null = null;

  try {
    const oauth2 =
      google.oauth2({
        auth: oauth2Client,
        version: "v2",
      });

    const userInfo =
      await oauth2.userinfo.get();

    googleEmail =
      userInfo.data.email ||
      null;
  } catch (error) {
    console.warn(
      "Could not retrieve Google account information:",
      error,
    );
  }

  /*
   * Save tokens.
   */

  const expiresAt =
    tokens.expiry_date
      ? new Date(tokens.expiry_date)
      : null;

  const connection =
    await prisma.googleAnalyticsConnection.upsert(
      {
        where: {
          userId,
        },

        create: {
          userId,

          propertyId:
            null,

          propertyName:
            null,

          accessToken:
            tokens.access_token,

          refreshToken,

          expiresAt,
        },

        update: {
          accessToken:
            tokens.access_token,

          refreshToken,

          expiresAt,
        },
      },
    );

  return {
    userId,

    connectionId:
      connection.id,

    googleEmail,
  };
}

/* =========================================================
   GET USER CONNECTION
========================================================= */

async function getUserConnection(
  userId: number,
) {
  const connection =
    await prisma.googleAnalyticsConnection.findUnique(
      {
        where: {
          userId,
        },
      },
    );

  if (!connection) {
    throw new Error(
      "Google Analytics is not connected",
    );
  }

  if (!connection.refreshToken) {
    throw new Error(
      "Google Analytics refresh token is missing. Please reconnect Google Analytics.",
    );
  }

  return connection;
}

/* =========================================================
   GET AUTHENTICATED GOOGLE CLIENT
========================================================= */

async function getAuthenticatedGoogleClient(
  userId: number,
) {
  const connection =
    await getUserConnection(
      userId,
    );

  const oauth2Client =
    createOAuthClient();

  oauth2Client.setCredentials({
    access_token:
      connection.accessToken,

    refresh_token:
      connection.refreshToken,

    expiry_date:
      connection.expiresAt
        ? connection.expiresAt.getTime()
        : undefined,
  });

  /*
   * Google OAuth2Client automatically refreshes
   * an expiring access token when a refresh token
   * is available.
   */

  const tokenResponse =
    await oauth2Client.getAccessToken();

  const accessToken =
    tokenResponse.token;

  if (!accessToken) {
    throw new Error(
      "Unable to obtain Google access token",
    );
  }

  /*
   * Save the current access token/expiry if
   * Google refreshed it.
   */

  const credentials =
    oauth2Client.credentials;

  if (
    credentials.access_token &&
    credentials.access_token !==
      connection.accessToken
  ) {
    await prisma.googleAnalyticsConnection.update(
      {
        where: {
          userId,
        },

        data: {
          accessToken:
            credentials.access_token,

          expiresAt:
            credentials.expiry_date
              ? new Date(
                  credentials.expiry_date,
                )
              : connection.expiresAt,
        },
      },
    );
  }

  return {
    oauth2Client,

    accessToken,
  };
}

/* =========================================================
   GET GOOGLE ANALYTICS STATUS
========================================================= */

export async function getGoogleAnalyticsStatus(
  userId: number,
) {
  const connection =
    await prisma.googleAnalyticsConnection.findUnique(
      {
        where: {
          userId,
        },
      },
    );

  if (!connection) {
    return {
      connected: false,

      property: null,
    };
  }

  return {
    connected: true,

    property:
      connection.propertyId
        ? {
            id:
              connection.propertyId,

            name:
              connection.propertyName ||
              connection.propertyId,
          }
        : null,
  };
}

/* =========================================================
   GET GA4 PROPERTIES
========================================================= */

export async function getGA4Properties(
  userId: number,
): Promise<GA4Property[]> {
  const {
    accessToken,
  } =
    await getAuthenticatedGoogleClient(
      userId,
    );

  /*
   * Google Analytics Admin API:
   *
   * accountSummaries.list
   *
   * This returns the accounts and properties
   * accessible by the connected Google account.
   */

  const response =
    await fetch(
      "https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200",
      {
        method: "GET",

        headers: {
          Authorization:
            `Bearer ${accessToken}`,

          Accept:
            "application/json",
        },
      },
    );

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Google Analytics Admin API error: ${errorText}`,
    );
  }

  const data =
    (await response.json()) as {
      accountSummaries?: Array<{
        name?: string;
        displayName?: string;

        propertySummaries?: Array<{
          property?: string;
          displayName?: string;
        }>;
      }>;
    };

  const properties: GA4Property[] =
    [];

  for (
    const account
    of data.accountSummaries || []
  ) {
    const accountId =
      account.name
        ?.replace(
          "accountSummaries/",
          "",
        ) || "";

    for (
      const property
      of account.propertySummaries || []
    ) {
      const propertyId =
        property.property
          ?.replace(
            "properties/",
            "",
          );

      if (!propertyId) {
        continue;
      }

      properties.push({
        id: propertyId,

        name:
          property.displayName ||
          propertyId,

        accountName:
          account.displayName,

        accountId,
      });
    }
  }

  return properties;
}

/* =========================================================
   SELECT GA4 PROPERTY
========================================================= */

export async function selectGA4Property(
  userId: number,
  propertyId: string,
) {
  const connection =
    await getUserConnection(
      userId,
    );

  /*
   * Verify that this property is actually
   * accessible by the connected Google account.
   */

  const properties =
    await getGA4Properties(
      userId,
    );

  const selected =
    properties.find(
      (property) =>
        property.id ===
        propertyId,
    );

  if (!selected) {
    throw new Error(
      "The selected GA4 property is not accessible by the connected Google account",
    );
  }

  const updated =
    await prisma.googleAnalyticsConnection.update(
      {
        where: {
          userId,
        },

        data: {
          propertyId:
            selected.id,

          propertyName:
            selected.name,
        },
      },
    );

  return {
    propertyId:
      updated.propertyId,

    propertyName:
      updated.propertyName,
  };
}

/* =========================================================
   DISCONNECT GOOGLE ANALYTICS
========================================================= */

export async function disconnectGoogleAnalytics(
  userId: number,
) {
  const connection =
    await prisma.googleAnalyticsConnection.findUnique(
      {
        where: {
          userId,
        },
      },
    );

  if (!connection) {
    return;
  }

  /*
   * Delete the connection from our database.
   */

  await prisma.googleAnalyticsConnection.delete(
    {
      where: {
        userId,
      },
    },
  );

  /*
   * Also remove GA property mappings from
   * the user's websites.
   */

  await prisma.website.updateMany({
    where: {
      userId,
    },

    data: {
      googleAnalyticsPropertyId:
        null,
    },
  });
}

/* =========================================================
   GET WEBSITE GA4 REPORT
========================================================= */

export async function getWebsiteGA4Report(
  userId: number,
  websiteId: number,
  startDate: string,
  endDate: string,
): Promise<GA4Report> {
  /*
   * Verify website belongs to user.
   */

  const website =
    await prisma.website.findFirst({
      where: {
        id: websiteId,

        userId,
      },
    });

  if (!website) {
    throw new Error(
      "Website not found",
    );
  }

  /*
   * Use the property connected specifically
   * to this website.
   */

  let propertyId =
    website.googleAnalyticsPropertyId;

  /*
   * If website has no specific property,
   * fall back to the user's selected GA4
   * property.
   */

  if (!propertyId) {
    const connection =
      await getUserConnection(
        userId,
      );

    propertyId =
      connection.propertyId;
  }

  if (!propertyId) {
    throw new Error(
      "No Google Analytics property is connected to this website",
    );
  }

  const {
    accessToken,
  } =
    await getAuthenticatedGoogleClient(
      userId,
    );

  /*
   * Google Analytics Data API.
   *
   * The property must be sent as:
   * properties/{PROPERTY_ID}
   */

  const response =
    await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(
        propertyId,
      )}:runReport`,
      {
        method: "POST",

        headers: {
          Authorization:
            `Bearer ${accessToken}`,

          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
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
              name: "activeUsers",
            },

            {
              name: "newUsers",
            },

            {
              name: "sessions",
            },

            {
              name: "screenPageViews",
            },

            {
              name: "bounceRate",
            },

            {
              name:
                "averageSessionDuration",
            },
          ],

          orderBys: [
            {
              dimension: {
                dimensionName:
                  "date",

                orderType:
                  "NUMERIC",
              },
            },
          ],
        }),
      },
    );

  if (!response.ok) {
    const errorText =
      await response.text();

    throw new Error(
      `Google Analytics Data API error: ${errorText}`,
    );
  }

  const data =
    (await response.json()) as {
      rows?: Array<{
        dimensionValues?: Array<{
          value?: string;
        }>;

        metricValues?: Array<{
          value?: string;
        }>;
      }>;
    };

  /*
   * Convert GA4 rows.
   */

  const rows =
    (data.rows || []).map(
      (row) => {
        const date =
          row.dimensionValues?.[0]
            ?.value || "";

        const values =
          row.metricValues || [];

        return {
          date,

          activeUsers:
            Number(
              values[0]?.value || 0,
            ),

          newUsers:
            Number(
              values[1]?.value || 0,
            ),

          sessions:
            Number(
              values[2]?.value || 0,
            ),

          screenPageViews:
            Number(
              values[3]?.value || 0,
            ),
        };
      },
    );

  /*
   * Calculate totals locally.
   *
   * Bounce rate and average session duration
   * are calculated from the report metrics.
   */

  let activeUsers = 0;
  let newUsers = 0;
  let sessions = 0;
  let screenPageViews = 0;

  let bounceRate =
    0;

  let averageSessionDuration =
    0;

  for (
    const row
    of data.rows || []
  ) {
    const values =
      row.metricValues || [];

    activeUsers +=
      Number(
        values[0]?.value || 0,
      );

    newUsers +=
      Number(
        values[1]?.value || 0,
      );

    sessions +=
      Number(
        values[2]?.value || 0,
      );

    screenPageViews +=
      Number(
        values[3]?.value || 0,
      );

    bounceRate =
      Number(
        values[4]?.value || 0,
      );

    averageSessionDuration =
      Number(
        values[5]?.value || 0,
      );
  }

  /*
   * Important:
   *
   * The current date-dimension report returns
   * bounceRate and averageSessionDuration per
   * day. For the dashboard's simple totals,
   * we use the returned metric values.
   */

  return {
    propertyId,

    startDate,

    endDate,

    totals: {
      activeUsers,

      newUsers,

      sessions,

      screenPageViews,

      bounceRate,

      averageSessionDuration,
    },

    rows,
  };
}
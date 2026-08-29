import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Globe,
  MousePointerClick,
  Search,
  TrendingUp,
} from "lucide-react";

import {
  getGA4WebsiteReport,
  getGoogleAnalyticsStatus,
  getUserWebsites,
  type GA4Report,
  type Website,
} from "../../services/googleAnalyticsService";

/* =========================================================
   HELPERS
========================================================= */

function formatNumber(
  value: number | null | undefined,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "0";
  }

  return new Intl.NumberFormat("en-US").format(value);
}

function formatPercentage(
  value: number | null | undefined,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "0%";
  }

  return `${(value * 100).toFixed(1)}%`;
}

function formatDuration(
  seconds: number | null | undefined,
): string {
  if (
    seconds === null ||
    seconds === undefined ||
    !Number.isFinite(seconds) ||
    seconds <= 0
  ) {
    return "0s";
  }

  const minutes = Math.floor(seconds / 60);

  const remainingSeconds = Math.round(
    seconds % 60,
  );

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

function formatDate(
  date: string | null | undefined,
): string {
  if (!date) {
    return "—";
  }

  /*
   * GA4 normally returns dates such as:
   * 20260829
   *
   * Convert to:
   * Aug 29
   */

  let normalizedDate = date;

  if (/^\d{8}$/.test(date)) {
    normalizedDate =
      `${date.slice(0, 4)}-${date.slice(
        4,
        6,
      )}-${date.slice(6, 8)}`;
  }

  const parsed = new Date(
    `${normalizedDate}T00:00:00`,
  );

  if (
    Number.isNaN(
      parsed.getTime(),
    )
  ) {
    return date;
  }

  return parsed.toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
    },
  );
}

function getDateInputValue(
  date: Date,
): string {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function SEOAnalytics() {
  /* =======================================================
     WEBSITES
  ======================================================= */

  const [
    websites,
    setWebsites,
  ] = useState<Website[]>([]);

  const [
    selectedWebsiteId,
    setSelectedWebsiteId,
  ] = useState<number | null>(null);

  /* =======================================================
     GOOGLE ANALYTICS
  ======================================================= */

  const [
    report,
    setReport,
  ] = useState<GA4Report | null>(null);

  const [
    gaConnected,
    setGaConnected,
  ] = useState(false);

  /* =======================================================
     LOADING / ERROR
  ======================================================= */

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    reportLoading,
    setReportLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  /* =======================================================
     DATE RANGE
  ======================================================= */

  const [
    startDate,
    setStartDate,
  ] = useState(() => {
    const date = new Date();

    date.setDate(
      date.getDate() - 30,
    );

    return getDateInputValue(date);
  });

  const [
    endDate,
    setEndDate,
  ] = useState(() =>
    getDateInputValue(
      new Date(),
    ),
  );

  /* =======================================================
     LOAD WEBSITES + GA STATUS
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    async function loadSEOData() {
      try {
        setLoading(true);
        setError("");

        const [
          websiteData,
          status,
        ] = await Promise.all([
          getUserWebsites(),
          getGoogleAnalyticsStatus(),
        ]);

        if (!mounted) {
          return;
        }

        setWebsites(
          websiteData,
        );

        setGaConnected(
          Boolean(status.connected),
        );

        if (
          websiteData.length > 0
        ) {
          setSelectedWebsiteId(
            websiteData[0].id,
          );
        } else {
          setSelectedWebsiteId(
            null,
          );
        }
      } catch (err) {
        if (!mounted) {
          return;
        }

        console.error(
          "SEO Analytics loading error:",
          err,
        );

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load SEO Analytics.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadSEOData();

    return () => {
      mounted = false;
    };
  }, []);

  /* =======================================================
     LOAD GA4 REPORT
  ======================================================= */

  useEffect(() => {
    if (
      !gaConnected ||
      !selectedWebsiteId
    ) {
      setReport(null);
      return;
    }

    if (
      !startDate ||
      !endDate
    ) {
      return;
    }

    if (
      startDate > endDate
    ) {
      setReport(null);

      setError(
        "Start date cannot be after end date.",
      );

      return;
    }

    let mounted = true;

    async function loadReport() {
      try {
        setReportLoading(true);
        setError("");

        const data =
          await getGA4WebsiteReport(
            selectedWebsiteId!,
            startDate,
            endDate,
          );

        if (!mounted) {
          return;
        }

        setReport(data);
      } catch (err) {
        if (!mounted) {
          return;
        }

        console.error(
          "SEO Analytics GA4 report error:",
          err,
        );

        setReport(null);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load Google Analytics data.",
        );
      } finally {
        if (mounted) {
          setReportLoading(false);
        }
      }
    }

    loadReport();

    return () => {
      mounted = false;
    };
  }, [
    gaConnected,
    selectedWebsiteId,
    startDate,
    endDate,
  ]);

  /* =======================================================
     SELECTED WEBSITE
  ======================================================= */

  const selectedWebsite =
    websites.find(
      (website) =>
        website.id ===
        selectedWebsiteId,
    );

  /* =======================================================
     CHART DATA
  ======================================================= */

  const chartData = useMemo(() => {
    if (
      !report ||
      !report.rows ||
      report.rows.length === 0
    ) {
      return [];
    }

    return report.rows.map(
      (row) => ({
        date: row.date,
        users:
          Number.isFinite(
            row.activeUsers,
          )
            ? row.activeUsers
            : 0,
      }),
    );
  }, [report]);

  const chartMax = useMemo(() => {
    if (
      chartData.length === 0
    ) {
      return 1;
    }

    return Math.max(
      ...chartData.map(
        (item) => item.users,
      ),
      1,
    );
  }, [chartData]);

  /* =======================================================
     SVG CHART
  ======================================================= */

  const chartWidth = 1000;
  const chartHeight = 260;

  const chartPaddingLeft = 45;
  const chartPaddingRight = 20;
  const chartPaddingTop = 20;
  const chartPaddingBottom = 45;

  const chartInnerWidth =
    chartWidth -
    chartPaddingLeft -
    chartPaddingRight;

  const chartInnerHeight =
    chartHeight -
    chartPaddingTop -
    chartPaddingBottom;

  const chartPoints = useMemo(() => {
    if (
      chartData.length === 0
    ) {
      return [];
    }

    return chartData.map(
      (item, index) => {
        const x =
          chartData.length === 1
            ? chartPaddingLeft +
              chartInnerWidth / 2
            : chartPaddingLeft +
              (index /
                (chartData.length - 1)) *
                chartInnerWidth;

        const normalized =
          item.users /
          chartMax;

        const y =
          chartPaddingTop +
          chartInnerHeight -
          normalized *
            chartInnerHeight;

        return {
          ...item,
          x,
          y,
        };
      },
    );
  }, [
    chartData,
    chartMax,
    chartInnerWidth,
    chartInnerHeight,
  ]);

  const linePath = useMemo(() => {
    if (
      chartPoints.length === 0
    ) {
      return "";
    }

    return chartPoints
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
      )
      .join(" ");
  }, [chartPoints]);

  const areaPath = useMemo(() => {
    if (
      chartPoints.length === 0
    ) {
      return "";
    }

    const first =
      chartPoints[0];

    const last =
      chartPoints[
        chartPoints.length - 1
      ];

    const bottom =
      chartPaddingTop +
      chartInnerHeight;

    return [
      `M ${first.x} ${bottom}`,
      ...chartPoints.map(
        (point, index) =>
          `${index === 0 ? "L" : "L"} ${point.x} ${point.y}`,
      ),
      `L ${last.x} ${bottom}`,
      "Z",
    ].join(" ");
  }, [
    chartPoints,
    chartInnerHeight,
  ]);

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="seo-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="seo-header">

        <div>
          <h1>
            SEO Analytics
          </h1>

          <p>
            Monitor your website traffic
            and Google Analytics performance.
          </p>
        </div>

        <div className="seo-period-wrapper">

          <div>
            <label>
              Start
            </label>

            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(event) =>
                setStartDate(
                  event.target.value,
                )
              }
            />
          </div>

          <div>
            <label>
              End
            </label>

            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) =>
                setEndDate(
                  event.target.value,
                )
              }
            />
          </div>

        </div>

      </div>

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div className="seo-error">
          {error}
        </div>
      )}

      {/* =================================================
          INITIAL LOADING
      ================================================= */}

      {loading ? (
        <div className="seo-empty">

          <div className="seo-loading-spinner" />

          <h2>
            Loading Websites...
          </h2>

          <p>
            Loading your websites and
            Google Analytics connection.
          </p>

        </div>
      ) : (
        <>

          {/* ===============================================
              WEBSITE SELECTOR
          =============================================== */}

          {websites.length > 0 && (
            <div className="seo-website-selector">

              <div>
                <span>
                  Website
                </span>

                <strong>
                  {selectedWebsite?.domain ||
                    "Select website"}
                </strong>
              </div>

              <select
                value={
                  selectedWebsiteId ?? ""
                }
                onChange={(event) => {
                  const value =
                    Number(
                      event.target.value,
                    );

                  setSelectedWebsiteId(
                    Number.isFinite(value)
                      ? value
                      : null,
                  );
                }}
              >

                {websites.map(
                  (website) => (
                    <option
                      key={
                        website.id
                      }
                      value={
                        website.id
                      }
                    >
                      {website.domain}
                    </option>
                  ),
                )}

              </select>

            </div>
          )}

          {/* ===============================================
              GOOGLE ANALYTICS NOT CONNECTED
          =============================================== */}

          {!gaConnected ? (
            <div className="seo-empty">

              <div className="seo-empty-icon">
                <Globe />
              </div>

              <h2>
                Google Analytics is not connected
              </h2>

              <p>
                Connect your Google Analytics
                account from Settings to see
                real website traffic data.
              </p>

            </div>
          ) : !selectedWebsite ? (
            /* =============================================
               NO WEBSITE
            ============================================= */

            <div className="seo-empty">

              <div className="seo-empty-icon">
                <Search />
              </div>

              <h2>
                No website available
              </h2>

              <p>
                Analyze a website first to
                view its analytics data.
              </p>

            </div>
          ) : reportLoading ? (
            /* =============================================
               REPORT LOADING
            ============================================= */

            <div className="seo-empty">

              <div className="seo-loading-spinner" />

              <h2>
                Loading Analytics...
              </h2>

              <p>
                Fetching real Google Analytics
                data for{" "}
                {selectedWebsite.domain}.
              </p>

            </div>
          ) : !report ? (
            /* =============================================
               NO REPORT
            ============================================= */

            <div className="seo-empty">

              <div className="seo-empty-icon">
                <TrendingUp />
              </div>

              <h2>
                No Analytics data
              </h2>

              <p>
                No Google Analytics data was
                returned for this website and
                date range.
              </p>

            </div>
          ) : (
            /* =============================================
               REAL GA4 DATA
            ============================================= */

            <>

              {/* =========================================
                  SELECTED WEBSITE
              ========================================= */}

              <div className="seo-selected-website">

                <div>
                  <span>
                    Analytics for
                  </span>

                  <strong>
                    {selectedWebsite.domain}
                  </strong>
                </div>

                <span>
                  {report.startDate}
                  {" → "}
                  {report.endDate}
                </span>

              </div>

              {/* =========================================
                  MAIN STATS
              ========================================= */}

              <div className="seo-stats">

                {/* ACTIVE USERS */}

                <div className="seo-card">

                  <div className="seo-card-top">

                    <span>
                      Active Users
                    </span>

                    <div className="seo-icon blue">
                      <Globe />
                    </div>

                  </div>

                  <h2>
                    {formatNumber(
                      report.totals
                        .activeUsers,
                    )}
                  </h2>

                  <p>
                    Real GA4 users
                  </p>

                </div>

                {/* NEW USERS */}

                <div className="seo-card">

                  <div className="seo-card-top">

                    <span>
                      New Users
                    </span>

                    <div className="seo-icon purple">
                      <Search />
                    </div>

                  </div>

                  <h2>
                    {formatNumber(
                      report.totals
                        .newUsers,
                    )}
                  </h2>

                  <p>
                    New visitors
                  </p>

                </div>

                {/* SESSIONS */}

                <div className="seo-card">

                  <div className="seo-card-top">

                    <span>
                      Sessions
                    </span>

                    <div className="seo-icon green">
                      <TrendingUp />
                    </div>

                  </div>

                  <h2>
                    {formatNumber(
                      report.totals
                        .sessions,
                    )}
                  </h2>

                  <p>
                    Total sessions
                  </p>

                </div>

                {/* PAGE VIEWS */}

                <div className="seo-card">

                  <div className="seo-card-top">

                    <span>
                      Page Views
                    </span>

                    <div className="seo-icon orange">
                      <MousePointerClick />
                    </div>

                  </div>

                  <h2>
                    {formatNumber(
                      report.totals
                        .screenPageViews,
                    )}
                  </h2>

                  <p>
                    Total page views
                  </p>

                </div>

              </div>

              {/* =========================================
                  SECONDARY STATS
              ========================================= */}

              <div className="seo-secondary-stats">

                <div className="seo-secondary-card">

                  <span>
                    Bounce Rate
                  </span>

                  <strong>
                    {formatPercentage(
                      report.totals
                        .bounceRate,
                    )}
                  </strong>

                  <p>
                    Percentage of sessions
                    without engagement.
                  </p>

                </div>

                <div className="seo-secondary-card">

                  <span>
                    Average Session Duration
                  </span>

                  <strong>
                    {formatDuration(
                      report.totals
                        .averageSessionDuration,
                    )}
                  </strong>

                  <p>
                    Average time per session.
                  </p>

                </div>

              </div>

              {/* =========================================
                  WEBSITE TRAFFIC CHART
              ========================================= */}

              <div className="seo-chart-card">

                <div className="seo-section-header">

                  <div>

                    <h2>
                      Website Traffic
                    </h2>

                    <p>
                      Daily active users from
                      your connected GA4 property.
                    </p>

                  </div>

                  <span className="chart-value">
                    {formatNumber(
                      report.totals
                        .activeUsers,
                    )}
                  </span>

                </div>

                {chartData.length === 0 ? (

                  <div className="seo-chart-empty">
                    No daily traffic data
                    available.
                  </div>

                ) : (

                  <div className="seo-chart">

                    <svg
                      className="seo-line-chart"
                      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                      preserveAspectRatio="none"
                      role="img"
                      aria-label="Website traffic chart"
                    >

                      <defs>

                        <linearGradient
                          id="seoTrafficGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#6366f1"
                            stopOpacity="0.30"
                          />

                          <stop
                            offset="100%"
                            stopColor="#6366f1"
                            stopOpacity="0.02"
                          />
                        </linearGradient>

                      </defs>

                      {/* GRID */}

                      <line
                        x1={chartPaddingLeft}
                        y1={
                          chartPaddingTop
                        }
                        x2={
                          chartWidth -
                          chartPaddingRight
                        }
                        y2={
                          chartPaddingTop
                        }
                        className="seo-grid-line"
                      />

                      <line
                        x1={chartPaddingLeft}
                        y1={
                          chartPaddingTop +
                          chartInnerHeight /
                            2
                        }
                        x2={
                          chartWidth -
                          chartPaddingRight
                        }
                        y2={
                          chartPaddingTop +
                          chartInnerHeight /
                            2
                        }
                        className="seo-grid-line"
                      />

                      <line
                        x1={chartPaddingLeft}
                        y1={
                          chartPaddingTop +
                          chartInnerHeight
                        }
                        x2={
                          chartWidth -
                          chartPaddingRight
                        }
                        y2={
                          chartPaddingTop +
                          chartInnerHeight
                        }
                        className="seo-grid-line"
                      />

                      {/* Y AXIS VALUES */}

                      <text
                        x="5"
                        y={
                          chartPaddingTop +
                          4
                        }
                        className="seo-axis-label"
                      >
                        {formatNumber(
                          chartMax,
                        )}
                      </text>

                      <text
                        x="5"
                        y={
                          chartPaddingTop +
                          chartInnerHeight /
                            2 +
                            4
                        }
                        className="seo-axis-label"
                      >
                        {formatNumber(
                          Math.round(
                            chartMax / 2,
                          ),
                        )}
                      </text>

                      <text
                        x="5"
                        y={
                          chartPaddingTop +
                          chartInnerHeight +
                          4
                        }
                        className="seo-axis-label"
                      >
                        0
                      </text>

                      {/* AREA */}

                      {areaPath && (
                        <path
                          d={areaPath}
                          className="seo-chart-area"
                        />
                      )}

                      {/* LINE */}

                      {linePath && (
                        <path
                          d={linePath}
                          className="seo-chart-line"
                        />
                      )}

                      {/* POINTS */}

                      {chartPoints.map(
                        (point, index) => (
                          <g
                            key={`${point.date}-${index}`}
                          >

                            <title>
                              {formatDate(
                                point.date,
                              )}
                              :{" "}
                              {formatNumber(
                                point.users,
                              )}{" "}
                              active users
                            </title>

                            <circle
                              cx={point.x}
                              cy={point.y}
                              r="4"
                              className="seo-chart-point"
                            />

                          </g>
                        ),
                      )}

                    </svg>

                    {/* X AXIS */}

                    <div className="seo-chart-labels">

                      {chartData.map(
                        (item, index) => {

                          const shouldShow =
                            chartData.length <=
                            6 ||
                            index === 0 ||
                            index ===
                              Math.floor(
                                chartData.length /
                                  2,
                              ) ||
                            index ===
                              chartData.length -
                                1;

                          if (
                            !shouldShow
                          ) {
                            return (
                              <span
                                key={`${item.date}-${index}`}
                                className="seo-chart-label-hidden"
                              />
                            );
                          }

                          return (
                            <span
                              key={`${item.date}-${index}`}
                            >
                              {formatDate(
                                item.date,
                              )}
                            </span>
                          );
                        },
                      )}

                    </div>

                  </div>

                )}

              </div>

              {/* =========================================
                  DAILY TRAFFIC TABLE
              ========================================= */}

              <div className="seo-table-card">

                <div className="seo-section-header">

                  <div>

                    <h2>
                      Daily Traffic
                    </h2>

                    <p>
                      Real daily data from
                      Google Analytics 4.
                    </p>

                  </div>

                </div>

                {report.rows.length === 0 ? (

                  <div className="seo-table-empty">
                    No data available for
                    this date range.
                  </div>

                ) : (

                  <div className="seo-table-wrapper">

                    <div className="seo-table">

                      <div className="seo-table-row seo-table-head">

                        <span>
                          Date
                        </span>

                        <span>
                          Active Users
                        </span>

                        <span>
                          New Users
                        </span>

                        <span>
                          Sessions
                        </span>

                        <span>
                          Page Views
                        </span>

                      </div>

                      {report.rows.map(
                        (row) => (

                          <div
                            className="seo-table-row"
                            key={row.date}
                          >

                            <strong>
                              {formatDate(
                                row.date,
                              )}
                            </strong>

                            <span>
                              {formatNumber(
                                row.activeUsers,
                              )}
                            </span>

                            <span>
                              {formatNumber(
                                row.newUsers,
                              )}
                            </span>

                            <span>
                              {formatNumber(
                                row.sessions,
                              )}
                            </span>

                            <span>
                              {formatNumber(
                                row.screenPageViews,
                              )}
                            </span>

                          </div>

                        ),
                      )}

                    </div>

                  </div>

                )}

              </div>

              {/* =========================================
                  SEARCH CONSOLE INFORMATION
              ========================================= */}

              <div className="seo-info-card">

                <Search />

                <div>

                  <strong>
                    Search rankings and keywords
                  </strong>

                  <p>
                    Keyword positions, impressions,
                    clicks, and Google Search CTR
                    require Google Search Console
                    data. Your current GA4 connection
                    provides website traffic and
                    engagement metrics only.
                  </p>

                </div>

              </div>

            </>

          )}

        </>
      )}

    </div>
  );
}
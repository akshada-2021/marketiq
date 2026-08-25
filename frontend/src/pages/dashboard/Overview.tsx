import {
  useEffect,
  useMemo,
  useState,
} from "react";

import WebsiteAnalyzer from "./WebsiteAnalyzer";

import {
  getGoogleAnalyticsReport,
  type GA4Report,
} from "../../services/googleAnalyticsService";

/* ========================================
   CONSTANTS
======================================== */

const GA4_PROPERTY_ID = "551454443";

/* ========================================
   TYPES
======================================== */

type TrafficPoint = {
  date: string;
  users: number;
  sessions: number;
  pageViews: number;
};

/* ========================================
   HELPER FUNCTIONS
======================================== */

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(
    Math.round(value)
  );
}

function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

function formatDateLabel(date: string): string {
  if (!date || date.length !== 8) {
    return date;
  }

  const year = date.substring(0, 4);
  const month = date.substring(4, 6);
  const day = date.substring(6, 8);

  return `${year}-${month}-${day}`;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) {
    return "0s";
  }

  const totalSeconds = Math.round(seconds);

  const minutes = Math.floor(
    totalSeconds / 60
  );

  const remainingSeconds =
    totalSeconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

/* ========================================
   COMPONENT
======================================== */

export default function Overview() {
  /* ========================================
     TODAY
  ======================================== */

  const today = useMemo(() => {
    const date = new Date();

    const year =
      date.getFullYear();

    const month =
      String(
        date.getMonth() + 1
      ).padStart(2, "0");

    const day =
      String(
        date.getDate()
      ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

  /* ========================================
     DEFAULT START DATE
  ======================================== */

  const defaultStartDate = useMemo(() => {
    const date = new Date();

    date.setDate(
      date.getDate() - 29
    );

    const year =
      date.getFullYear();

    const month =
      String(
        date.getMonth() + 1
      ).padStart(2, "0");

    const day =
      String(
        date.getDate()
      ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

  /* ========================================
     DATE STATE
  ======================================== */

  const [
    startDate,
    setStartDate,
  ] = useState(
    defaultStartDate
  );

  const [
    endDate,
    setEndDate,
  ] = useState(today);

  /* ========================================
     GA4 STATE
  ======================================== */

  const [
    report,
    setReport,
  ] = useState<GA4Report | null>(
    null
  );

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null
  );

  /* ========================================
     LOAD GA4 DATA
  ======================================== */

  useEffect(() => {
    let cancelled = false;

    async function loadAnalytics() {
      if (!startDate || !endDate) {
        return;
      }

      if (startDate > endDate) {
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const result =
          await getGoogleAnalyticsReport(
            GA4_PROPERTY_ID,
            startDate,
            endDate
          );

        if (!cancelled) {
          setReport(result);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error(
          "GA4 frontend error:",
          err
        );

        setReport(null);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load Google Analytics data"
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, [
    startDate,
    endDate,
  ]);

  /* ========================================
     PROCESS GA4 ROWS
  ======================================== */

  const analytics = useMemo(() => {
    const rows =
      report?.data?.rows ?? [];

    let users = 0;
    let sessions = 0;
    let pageViews = 0;
    let engagementRateTotal = 0;
    let averageDurationTotal = 0;

    const traffic: TrafficPoint[] =
      rows.map((row) => {
        const rawDate =
          row.dimensionValues?.[0]
            ?.value ?? "";

        /*
          GA4 normally returns dates as:
          YYYYMMDD

          Convert them to:
          YYYY-MM-DD
        */
        const date =
          formatDateLabel(rawDate);

        const rowUsers =
          Number(
            row.metricValues?.[0]
              ?.value ?? 0
          );

        const rowSessions =
          Number(
            row.metricValues?.[1]
              ?.value ?? 0
          );

        const rowPageViews =
          Number(
            row.metricValues?.[2]
              ?.value ?? 0
          );

        const rowEngagementRate =
          Number(
            row.metricValues?.[3]
              ?.value ?? 0
          );

        const rowAverageDuration =
          Number(
            row.metricValues?.[4]
              ?.value ?? 0
          );

        users += rowUsers;
        sessions += rowSessions;
        pageViews += rowPageViews;

        engagementRateTotal +=
          rowEngagementRate;

        averageDurationTotal +=
          rowAverageDuration;

        return {
          date,
          users: rowUsers,
          sessions: rowSessions,
          pageViews: rowPageViews,
        };
      });

    const rowCount =
      rows.length || 1;

    const engagementRate =
      engagementRateTotal /
      rowCount;

    const averageSessionDuration =
      averageDurationTotal /
      rowCount;

    return {
      users,
      sessions,
      pageViews,
      engagementRate,
      averageSessionDuration,
      traffic,
    };
  }, [report]);

  /* ========================================
     TRAFFIC CHART VALUES
  ======================================== */

  const chartData = useMemo(() => {
    const traffic =
      analytics.traffic;

    if (traffic.length === 0) {
      return {
        points: "",
        max: 1,
      };
    }

    const max = Math.max(
      ...traffic.map(
        (item) => item.users
      ),
      1
    );

    const width = 700;
    const height = 220;

    const points =
      traffic
        .map((item, index) => {
          const x =
            traffic.length === 1
              ? width / 2
              : (index /
                  (traffic.length - 1)) *
                width;

          const y =
            height -
            (item.users / max) *
              height;

          return `${x},${y}`;
        })
        .join(" ");

    return {
      points,
      max,
    };
  }, [analytics.traffic]);

  /* ========================================
     HANDLERS
  ======================================== */

  const handleStartDateChange = (
    value: string
  ) => {
    setStartDate(value);

    if (value > endDate) {
      setEndDate(value);
    }
  };

  const handleEndDateChange = (
    value: string
  ) => {
    if (value > today) {
      setEndDate(today);
      return;
    }

    setEndDate(value);
  };

  /* ========================================
     RENDER
  ======================================== */

  return (
    <div className="overview-page">

      {/* ========================================
          HEADER
      ======================================== */}

      <div className="overview-header">

        <div>
          <h2>
            Overview
          </h2>

          <p>
            Here&apos;s what&apos;s
            happening with your
            marketing performance.
          </p>
        </div>

        {/* ========================================
            DATE RANGE
        ======================================== */}

        <div className="overview-date">

          <div className="date-picker">

            <span className="calendar-icon">
              📅
            </span>

            <div className="date-inputs">

              <div>
                <label>
                  From
                </label>

                <input
                  type="date"
                  value={startDate}
                  max={today}
                  onChange={(event) =>
                    handleStartDateChange(
                      event.target.value
                    )
                  }
                />
              </div>

              <span className="date-separator">
                →
              </span>

              <div>
                <label>
                  To
                </label>

                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  max={today}
                  onChange={(event) =>
                    handleEndDateChange(
                      event.target.value
                    )
                  }
                />
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================
          WEBSITE ANALYZER
      ======================================== */}

      <WebsiteAnalyzer
        startDate={startDate}
        endDate={endDate}
      />

      {/* ========================================
          LOADING
      ======================================== */}

      {loading && (
        <div
          style={{
            padding: "12px 0",
            color: "#64748b",
            fontSize: "13px",
          }}
        >
          Loading Google Analytics data...
        </div>
      )}

      {/* ========================================
          ERROR
      ======================================== */}

      {error && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px 16px",
            border: "1px solid #fecaca",
            borderRadius: "8px",
            background: "#fef2f2",
            color: "#b91c1c",
            fontSize: "13px",
          }}
        >
          Google Analytics: {error}
        </div>
      )}

      {/* ========================================
          STAT CARDS
      ======================================== */}

      <div className="stats-grid">

        {/* WEBSITE USERS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div>

              <span className="stat-label">
                Website Users
              </span>

              <strong className="stat-value">
                {loading
                  ? "..."
                  : formatNumber(
                      analytics.users
                    )}
              </strong>

            </div>

            <div className="stat-icon blue">
              ↗
            </div>

          </div>

          <div className="stat-footer">

            <span>
              GA4
            </span>

            <span>
              selected period
            </span>

          </div>

        </div>

        {/* SESSIONS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div>

              <span className="stat-label">
                Sessions
              </span>

              <strong className="stat-value">
                {loading
                  ? "..."
                  : formatNumber(
                      analytics.sessions
                    )}
              </strong>

            </div>

            <div className="stat-icon green">
              ↗
            </div>

          </div>

          <div className="stat-footer">

            <span>
              GA4
            </span>

            <span>
              selected period
            </span>

          </div>

        </div>

        {/* PAGE VIEWS */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div>

              <span className="stat-label">
                Page Views
              </span>

              <strong className="stat-value">
                {loading
                  ? "..."
                  : formatNumber(
                      analytics.pageViews
                    )}
              </strong>

            </div>

            <div className="stat-icon purple">
              #
            </div>

          </div>

          <div className="stat-footer">

            <span>
              GA4
            </span>

            <span>
              selected period
            </span>

          </div>

        </div>

        {/* ENGAGEMENT */}

        <div className="stat-card">

          <div className="stat-card-top">

            <div>

              <span className="stat-label">
                Engagement Rate
              </span>

              <strong className="stat-value">
                {loading
                  ? "..."
                  : formatPercentage(
                      analytics.engagementRate *
                        100
                    )}
              </strong>

            </div>

            <div className="stat-icon orange">
              ✓
            </div>

          </div>

          <div className="stat-footer">

            <span>
              GA4
            </span>

            <span>
              selected period
            </span>

          </div>

        </div>

      </div>

      {/* ========================================
          TRAFFIC + CHANNELS
      ======================================== */}

      <div className="dashboard-grid">

        {/* TRAFFIC */}

        <div className="dashboard-card traffic-card">

          <div className="card-header">

            <div>

              <h3>
                Traffic Overview
              </h3>

              <p>
                Daily users from{" "}
                {startDate} to{" "}
                {endDate}
              </p>

            </div>

            <div className="card-filter">
              {startDate} →{" "}
              {endDate}
            </div>

          </div>

          <div className="traffic-chart">

            <div className="chart-y-axis">

              <span>
                {formatNumber(
                  chartData.max
                )}
              </span>

              <span>
                {formatNumber(
                  chartData.max * 0.66
                )}
              </span>

              <span>
                {formatNumber(
                  chartData.max * 0.33
                )}
              </span>

              <span>
                0
              </span>

            </div>

            <div className="chart-area">

              <div className="chart-grid-line line-1" />
              <div className="chart-grid-line line-2" />
              <div className="chart-grid-line line-3" />
              <div className="chart-grid-line line-4" />

              {analytics.traffic.length > 0 ? (
                <svg
                  className="traffic-svg"
                  viewBox="0 0 700 250"
                  preserveAspectRatio="none"
                >
                  <polyline
                    points={
                      chartData.points
                    }
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="3"
                  />
                </svg>
              ) : (
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems:
                      "center",
                    justifyContent:
                      "center",
                    color:
                      "#94a3b8",
                    fontSize:
                      "13px",
                  }}
                >
                  No traffic data
                  available
                </div>
              )}

              <div className="chart-x-axis">

                <span>
                  {analytics.traffic.length > 0
                    ? analytics.traffic[0].date
                    : startDate}
                </span>

                <span>
                  Selected range
                </span>

                <span>
                  {analytics.traffic.length > 0
                    ? analytics.traffic[
                        analytics.traffic.length - 1
                      ].date
                    : endDate}
                </span>

              </div>

            </div>

          </div>

        </div>

        {/* GOOGLE ANALYTICS SUMMARY */}

        <div className="dashboard-card channels-card">

          <div className="card-header">

            <div>

              <h3>
                Google Analytics
              </h3>

              <p>
                Selected period
              </p>

            </div>

            <div className="card-filter">
              GA4
            </div>

          </div>

          <div className="channel-list">

            <div className="channel-item">

              <div className="channel-info">

                <div className="channel-icon organic">
                  U
                </div>

                <div>

                  <strong>
                    Users
                  </strong>

                  <span>
                    Total users
                  </span>

                </div>

              </div>

              <strong>
                {formatNumber(
                  analytics.users
                )}
              </strong>

            </div>

            <div className="channel-item">

              <div className="channel-info">

                <div className="channel-icon social">
                  S
                </div>

                <div>

                  <strong>
                    Sessions
                  </strong>

                  <span>
                    Total sessions
                  </span>

                </div>

              </div>

              <strong>
                {formatNumber(
                  analytics.sessions
                )}
              </strong>

            </div>

            <div className="channel-item">

              <div className="channel-info">

                <div className="channel-icon direct">
                  V
                </div>

                <div>

                  <strong>
                    Page Views
                  </strong>

                  <span>
                    Screen/page views
                  </span>

                </div>

              </div>

              <strong>
                {formatNumber(
                  analytics.pageViews
                )}
              </strong>

            </div>

            <div className="channel-item">

              <div className="channel-info">

                <div className="channel-icon referral">
                  T
                </div>

                <div>

                  <strong>
                    Avg. Duration
                  </strong>

                  <span>
                    Session duration
                  </span>

                </div>

              </div>

              <strong>
                {formatDuration(
                  analytics.averageSessionDuration
                )}
              </strong>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================
          BOTTOM GRID
      ======================================== */}

      <div className="bottom-grid">

        {/* TOP KEYWORDS */}

        <div className="dashboard-card keywords-card">

          <div className="card-header">

            <div>

              <h3>
                Top Keywords
              </h3>

              <p>
                Your best performing
                search terms
              </p>

            </div>

            <button
              type="button"
              className="view-button"
            >
              View all
            </button>

          </div>

          <div className="keyword-table">

            <div className="keyword-row keyword-header">

              <span>
                Keyword
              </span>

              <span>
                Position
              </span>

              <span>
                Change
              </span>

              <span>
                Traffic
              </span>

            </div>

            <div className="keyword-row">

              <span className="keyword-name">
                marketing intelligence
              </span>

              <strong>
                1
              </strong>

              <span className="positive">
                ↑ 2
              </span>

              <span>
                4,820
              </span>

            </div>

            <div className="keyword-row">

              <span className="keyword-name">
                marketing analytics
              </span>

              <strong>
                3
              </strong>

              <span className="positive">
                ↑ 4
              </span>

              <span>
                3,942
              </span>

            </div>

            <div className="keyword-row">

              <span className="keyword-name">
                SEO analytics tools
              </span>

              <strong>
                5
              </strong>

              <span className="positive">
                ↑ 1
              </span>

              <span>
                2,821
              </span>

            </div>

            <div className="keyword-row">

              <span className="keyword-name">
                digital marketing
              </span>

              <strong>
                8
              </strong>

              <span className="negative">
                ↓ 2
              </span>

              <span>
                2,214
              </span>

            </div>

          </div>

        </div>

        {/* RECOMMENDATIONS */}

        <div className="dashboard-card recommendations-card">

          <div className="card-header">

            <div>

              <h3>
                Recommendations
              </h3>

              <p>
                Actions to improve
                performance
              </p>

            </div>

            <button
              type="button"
              className="more-button"
            >
              ⋮
            </button>

          </div>

          <div className="recommendation-list">

            <div className="recommendation-item">

              <div className="recommendation-icon seo">
                ↗
              </div>

              <div>

                <strong>
                  Improve SEO rankings
                </strong>

                <p>
                  12 keywords are close
                  to page one.
                </p>

              </div>

            </div>

            <div className="recommendation-item">

              <div className="recommendation-icon content">
                ✦
              </div>

              <div>

                <strong>
                  Create new content
                </strong>

                <p>
                  8 content opportunities
                  found.
                </p>

              </div>

            </div>

            <div className="recommendation-item">

              <div className="recommendation-icon campaign">
                ◈
              </div>

              <div>

                <strong>
                  Optimize campaigns
                </strong>

                <p>
                  3 campaigns need
                  attention.
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ========================================
          DATE PICKER CSS
      ======================================== */}

      <style>{`

        .overview-date {
          display: flex;
          align-items: center;
        }

        .date-picker {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
        }

        .calendar-icon {
          font-size: 16px;
        }

        .date-inputs {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .date-inputs > div {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .date-inputs label {
          font-size: 9px;
          color: #94a3b8;
          font-weight: 600;
        }

        .date-inputs input {
          border: none;
          outline: none;
          background: transparent;
          color: #334155;
          font-size: 11px;
          font-family: inherit;
          cursor: pointer;
        }

        .date-inputs input::-webkit-calendar-picker-indicator {
          cursor: pointer;
        }

        .date-separator {
          color: #94a3b8;
          font-size: 13px;
          margin-top: 8px;
        }

        .card-filter {
          padding: 8px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: #ffffff;
          color: #475569;
          font-size: 11px;
        }

        @media (max-width: 700px) {

          .overview-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }

          .overview-date {
            width: 100%;
          }

          .date-picker {
            width: 100%;
            box-sizing: border-box;
          }

          .date-inputs {
            width: 100%;
            justify-content: space-between;
          }

        }

      `}</style>

    </div>
  );
}
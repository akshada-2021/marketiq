import { useEffect, useMemo, useState } from "react";

import {
  getUserWebsites,
  getGA4WebsiteReport,
  type Website,
  type GA4Report,
} from "../../services/googleAnalyticsService";

/* =========================================================
   HELPERS
========================================================= */

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(
    Number.isFinite(value) ? value : 0,
  );
}

function formatPercentage(value: number): string {
  return `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0s";
  }

  const totalSeconds = Math.round(seconds);

  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

function getDefaultStartDate(): string {
  const date = new Date();

  date.setDate(date.getDate() - 30);

  return date.toISOString().split("T")[0];
}

function getDefaultEndDate(): string {
  return new Date().toISOString().split("T")[0];
}

function formatDate(dateString: string): string {
  if (!dateString) {
    return "";
  }

  /*
   * GA4 date can sometimes be returned as:
   * 20260826
   *
   * Convert it to:
   * Aug 26
   */

  if (/^\d{8}$/.test(dateString)) {
    const year = Number(dateString.substring(0, 4));
    const month = Number(dateString.substring(4, 6)) - 1;
    const day = Number(dateString.substring(6, 8));

    return new Date(year, month, day).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
      },
    );
  }

  return new Date(dateString).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
    },
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function Overview() {
  const [websites, setWebsites] =
    useState<Website[]>([]);

  const [selectedWebsiteId, setSelectedWebsiteId] =
    useState<number | null>(null);

  const [report, setReport] =
    useState<GA4Report | null>(null);

  const [startDate, setStartDate] =
    useState(getDefaultStartDate());

  const [endDate, setEndDate] =
    useState(getDefaultEndDate());

  const [loadingWebsites, setLoadingWebsites] =
    useState(true);

  const [loadingReport, setLoadingReport] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  /* =======================================================
     LOAD USER WEBSITES
  ======================================================= */

  useEffect(() => {
    const loadWebsites = async () => {
      try {
        setLoadingWebsites(true);
        setError(null);

        const result =
          await getUserWebsites();

        setWebsites(result);

        /*
         * Automatically select the first website
         * which has a connected GA4 property.
         */

        const connectedWebsite =
          result.find(
            (website) =>
              !!website.googleAnalyticsPropertyId,
          );

        if (connectedWebsite) {
          setSelectedWebsiteId(
            connectedWebsite.id,
          );
        } else if (result.length > 0) {
          setSelectedWebsiteId(
            result[0].id,
          );
        }
      } catch (err) {
        console.error(
          "Failed to load websites:",
          err,
        );

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your websites.",
        );
      } finally {
        setLoadingWebsites(false);
      }
    };

    loadWebsites();
  }, []);

  /* =======================================================
     LOAD GA4 REPORT
  ======================================================= */

  useEffect(() => {
    if (!selectedWebsiteId) {
      setReport(null);
      return;
    }

    const selectedWebsite =
      websites.find(
        (website) =>
          website.id === selectedWebsiteId,
      );

    /*
     * Don't request GA4 data when the website
     * does not have a GA4 property connected.
     */

    if (
      !selectedWebsite?.googleAnalyticsPropertyId
    ) {
      setReport(null);
      return;
    }

    const loadReport = async () => {
      try {
        setLoadingReport(true);
        setError(null);

        const result =
          await getGA4WebsiteReport(
            selectedWebsiteId,
            startDate,
            endDate,
          );

        setReport(result);
      } catch (err) {
        console.error(
          "Failed to load GA4 report:",
          err,
        );

        setReport(null);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load Google Analytics data.",
        );
      } finally {
        setLoadingReport(false);
      }
    };

    loadReport();
  }, [
    selectedWebsiteId,
    startDate,
    endDate,
    websites,
  ]);

  /* =======================================================
     SELECTED WEBSITE
  ======================================================= */

  const selectedWebsite = useMemo(
    () =>
      websites.find(
        (website) =>
          website.id === selectedWebsiteId,
      ) || null,
    [websites, selectedWebsiteId],
  );

  /* =======================================================
     REPORT TOTALS
  ======================================================= */

  const totals = report?.totals;

  const activeUsers =
    totals?.activeUsers ?? 0;

  const newUsers =
    totals?.newUsers ?? 0;

  const sessions =
    totals?.sessions ?? 0;

  const pageViews =
    totals?.screenPageViews ?? 0;

  const bounceRate =
    totals?.bounceRate ?? 0;

  const averageSessionDuration =
    totals?.averageSessionDuration ?? 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="overview-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="overview-header">

        <div>
          <h1>Overview</h1>

          <p>
            Monitor your website performance
            and Google Analytics data.
          </p>
        </div>

        <div className="date-controls">

          <label>
            <span>From</span>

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
          </label>

          <label>
            <span>To</span>

            <input
              type="date"
              value={endDate}
              min={startDate}
              max={
                new Date()
                  .toISOString()
                  .split("T")[0]
              }
              onChange={(event) =>
                setEndDate(
                  event.target.value,
                )
              }
            />
          </label>

        </div>

      </div>

      {/* =================================================
          WEBSITE SELECTOR
      ================================================= */}

      <div className="website-selector-card">

        <div className="website-selector-content">

          <div>
            <strong>
              Website
            </strong>

            <span>
              Select the website whose
              analytics you want to view.
            </span>
          </div>

          {loadingWebsites ? (
            <div className="selector-loading">
              Loading websites...
            </div>
          ) : websites.length === 0 ? (
            <div className="selector-empty">
              No websites found.
            </div>
          ) : (
            <select
              value={
                selectedWebsiteId ?? ""
              }
              onChange={(event) =>
                setSelectedWebsiteId(
                  Number(event.target.value),
                )
              }
            >
              {websites.map(
                (website) => (
                  <option
                    key={website.id}
                    value={website.id}
                  >
                    {website.domain}
                    {website.googleAnalyticsPropertyId
                      ? " — GA4 Connected"
                      : " — GA4 Not Connected"}
                  </option>
                ),
              )}
            </select>
          )}

        </div>

        {selectedWebsite && (
          <div className="website-url">
            {selectedWebsite.url}
          </div>
        )}

      </div>

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div className="overview-error">
          <strong>
            Unable to load analytics
          </strong>

          <span>
            {error}
          </span>
        </div>
      )}

      {/* =================================================
          NO GA4 PROPERTY
      ================================================= */}

      {selectedWebsite &&
        !selectedWebsite.googleAnalyticsPropertyId &&
        !loadingReport && (
          <div className="no-ga-card">

            <div className="no-ga-icon">
              !
            </div>

            <div>
              <strong>
                Google Analytics is not
                connected to this website.
              </strong>

              <p>
                Go to Settings or Website
                Google Analytics and connect
                a GA4 property to see
                analytics here.
              </p>
            </div>

          </div>
        )}

      {/* =================================================
          LOADING
      ================================================= */}

      {loadingReport && (
        <div className="report-loading">
          <div className="loading-spinner" />

          <span>
            Loading Google Analytics data...
          </span>
        </div>
      )}

      {/* =================================================
          STAT CARDS
      ================================================= */}

      {report && !loadingReport && (
        <>

          <div className="stats-grid">

            {/* ACTIVE USERS */}

            <div className="stat-card">

              <div className="stat-card-top">
                <span>
                  Active Users
                </span>

                <div className="stat-icon">
                  👥
                </div>
              </div>

              <strong>
                {formatNumber(
                  activeUsers,
                )}
              </strong>

              <small>
                Users during selected period
              </small>

            </div>

            {/* NEW USERS */}

            <div className="stat-card">

              <div className="stat-card-top">
                <span>
                  New Users
                </span>

                <div className="stat-icon">
                  ✨
                </div>
              </div>

              <strong>
                {formatNumber(
                  newUsers,
                )}
              </strong>

              <small>
                New visitors
              </small>

            </div>

            {/* SESSIONS */}

            <div className="stat-card">

              <div className="stat-card-top">
                <span>
                  Sessions
                </span>

                <div className="stat-icon">
                  📊
                </div>
              </div>

              <strong>
                {formatNumber(
                  sessions,
                )}
              </strong>

              <small>
                Total sessions
              </small>

            </div>

            {/* PAGE VIEWS */}

            <div className="stat-card">

              <div className="stat-card-top">
                <span>
                  Page Views
                </span>

                <div className="stat-icon">
                  📄
                </div>
              </div>

              <strong>
                {formatNumber(
                  pageViews,
                )}
              </strong>

              <small>
                Total page views
              </small>

            </div>

          </div>

          {/* =================================================
              SECONDARY METRICS
          ================================================= */}

          <div className="secondary-grid">

            <div className="metric-card">

              <span>
                Bounce Rate
              </span>

              <strong>
                {formatPercentage(
                  bounceRate,
                )}
              </strong>

              <small>
                Percentage of sessions
                that bounced
              </small>

            </div>

            <div className="metric-card">

              <span>
                Average Session Duration
              </span>

              <strong>
                {formatDuration(
                  averageSessionDuration,
                )}
              </strong>

              <small>
                Average time per session
              </small>

            </div>

          </div>

          {/* =================================================
              TRAFFIC OVERVIEW
          ================================================= */}

          <div className="dashboard-card">

            <div className="dashboard-card-header">

              <div>
                <h2>
                  Traffic Overview
                </h2>

                <p>
                  Daily visitors and sessions
                  for the selected period.
                </p>
              </div>

              <div className="period-label">
                {report.startDate}
                {" "}
                →
                {" "}
                {report.endDate}
              </div>

            </div>

            {report.rows.length === 0 ? (
              <div className="chart-empty">
                No traffic data is available
                for this date range.
              </div>
            ) : (
              <div className="traffic-table">

                <div className="traffic-table-header">

                  <span>
                    Date
                  </span>

                  <span>
                    Users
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
                      className="traffic-table-row"
                      key={row.date}
                    >

                      <span>
                        {formatDate(
                          row.date,
                        )}
                      </span>

                      <span>
                        {formatNumber(
                          row.activeUsers,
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
            )}

          </div>

          {/* =================================================
              CONNECTED PROPERTY
          ================================================= */}

          <div className="dashboard-card">

            <div className="dashboard-card-header">

              <div>
                <h2>
                  Connected Google Analytics
                </h2>

                <p>
                  GA4 property currently
                  providing this data.
                </p>
              </div>

            </div>

            <div className="connected-property">

              <div className="connected-icon">
                ✓
              </div>

              <div>

                <strong>
                  {selectedWebsite?.domain ||
                    "Website"}
                </strong>

                <span>
                  Property ID:{" "}
                  {report.propertyId}
                </span>

              </div>

            </div>

          </div>

        </>
      )}

      {/* =================================================
          CSS
      ================================================= */}

      <style>{`

        .overview-page {
          min-height: 100vh;
          padding: 30px;
          background: #f8fafc;
          box-sizing: border-box;
        }

        .overview-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 22px;
        }

        .overview-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
          font-weight: 700;
        }

        .overview-header p {
          margin: 7px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .date-controls {
          display: flex;
          gap: 10px;
        }

        .date-controls label {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .date-controls span {
          color: #64748b;
          font-size: 10px;
          font-weight: 600;
        }

        .date-controls input {
          padding: 9px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: white;
          color: #334155;
          outline: none;
        }

        .date-controls input:focus {
          border-color: #6366f1;
        }

        .website-selector-card {
          padding: 18px;
          margin-bottom: 20px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: white;
        }

        .website-selector-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .website-selector-content > div:first-child {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .website-selector-content strong {
          color: #334155;
          font-size: 13px;
        }

        .website-selector-content span {
          color: #94a3b8;
          font-size: 10px;
        }

        .website-selector-card select {
          min-width: 280px;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: white;
          color: #334155;
          outline: none;
        }

        .website-url {
          margin-top: 10px;
          color: #6366f1;
          font-size: 11px;
        }

        .selector-loading,
        .selector-empty {
          color: #64748b;
          font-size: 11px;
        }

        .overview-error {
          display: flex;
          flex-direction: column;
          gap: 5px;
          padding: 13px;
          margin-bottom: 20px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 11px;
        }

        .no-ga-card {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 18px;
          margin-bottom: 20px;
          border: 1px solid #fed7aa;
          border-radius: 12px;
          background: #fff7ed;
        }

        .no-ga-icon {
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #f97316;
          color: white;
          font-weight: 700;
        }

        .no-ga-card strong {
          color: #9a3412;
          font-size: 12px;
        }

        .no-ga-card p {
          margin: 5px 0 0;
          color: #c2410c;
          font-size: 10px;
        }

        .report-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 160px;
          margin-bottom: 20px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: white;
          color: #64748b;
          font-size: 12px;
        }

        .loading-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid #e2e8f0;
          border-top-color: #4f46e5;
          border-radius: 50%;
          animation: overview-spin 0.8s linear infinite;
        }

        @keyframes overview-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 18px;
        }

        .stat-card {
          padding: 20px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: white;
        }

        .stat-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }

        .stat-card-top > span {
          color: #64748b;
          font-size: 11px;
          font-weight: 600;
        }

        .stat-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #eef2ff;
          font-size: 15px;
        }

        .stat-card > strong {
          display: block;
          color: #0f172a;
          font-size: 25px;
          line-height: 1;
        }

        .stat-card > small {
          display: block;
          margin-top: 9px;
          color: #94a3b8;
          font-size: 9px;
        }

        .secondary-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }

        .metric-card {
          padding: 20px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: white;
        }

        .metric-card > span {
          display: block;
          margin-bottom: 10px;
          color: #64748b;
          font-size: 11px;
          font-weight: 600;
        }

        .metric-card > strong {
          display: block;
          color: #0f172a;
          font-size: 24px;
        }

        .metric-card > small {
          display: block;
          margin-top: 7px;
          color: #94a3b8;
          font-size: 9px;
        }

        .dashboard-card {
          margin-bottom: 20px;
          padding: 22px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: white;
        }

        .dashboard-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 18px;
        }

        .dashboard-card-header h2 {
          margin: 0;
          color: #0f172a;
          font-size: 15px;
        }

        .dashboard-card-header p {
          margin: 5px 0 0;
          color: #94a3b8;
          font-size: 10px;
        }

        .period-label {
          padding: 7px 10px;
          border-radius: 6px;
          background: #f8fafc;
          color: #64748b;
          font-size: 9px;
        }

        .traffic-table {
          overflow-x: auto;
          border: 1px solid #f1f5f9;
          border-radius: 8px;
        }

        .traffic-table-header,
        .traffic-table-row {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 10px;
          padding: 11px 14px;
          min-width: 500px;
        }

        .traffic-table-header {
          background: #f8fafc;
          color: #64748b;
          font-size: 9px;
          font-weight: 700;
        }

        .traffic-table-row {
          border-top: 1px solid #f1f5f9;
          color: #334155;
          font-size: 10px;
        }

        .traffic-table-row span:not(:first-child) {
          text-align: right;
        }

        .chart-empty {
          padding: 45px 20px;
          text-align: center;
          color: #94a3b8;
          font-size: 11px;
        }

        .connected-property {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border: 1px solid #bbf7d0;
          border-radius: 9px;
          background: #f0fdf4;
        }

        .connected-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #16a34a;
          color: white;
          font-weight: 700;
        }

        .connected-property div:last-child {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .connected-property strong {
          color: #166534;
          font-size: 11px;
        }

        .connected-property span {
          color: #64748b;
          font-size: 9px;
        }

        @media (max-width: 1000px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 800px) {
          .overview-header {
            flex-direction: column;
            align-items: stretch;
          }

          .website-selector-content {
            flex-direction: column;
            align-items: stretch;
          }

          .website-selector-card select {
            width: 100%;
            min-width: 0;
          }

          .secondary-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .overview-page {
            padding: 18px;
          }

          .date-controls {
            flex-direction: column;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .dashboard-card-header {
            flex-direction: column;
          }
        }

      `}</style>

    </div>
  );
}
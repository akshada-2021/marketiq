import {
  useEffect,
  useState,
} from "react";

import WebsiteAnalyzer from "./WebsiteAnalyzer";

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
  value: number,
): string {
  return new Intl.NumberFormat(
    "en-US",
  ).format(
    Number.isFinite(value)
      ? value
      : 0,
  );
}

function formatPercentage(
  value: number,
): string {
  if (!Number.isFinite(value)) {
    return "0%";
  }

  return `${(
    value * 100
  ).toFixed(1)}%`;
}

function formatDuration(
  seconds: number,
): string {
  if (
    !Number.isFinite(seconds) ||
    seconds <= 0
  ) {
    return "0s";
  }

  const minutes =
    Math.floor(seconds / 60);

  const remainingSeconds =
    Math.round(seconds % 60);

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

/* =========================================================
   DATE HELPERS
========================================================= */

function getDefaultStartDate(): string {
  const date = new Date();

  date.setDate(
    date.getDate() - 30,
  );

  return date
    .toISOString()
    .split("T")[0];
}

function getDefaultEndDate(): string {
  return new Date()
    .toISOString()
    .split("T")[0];
}

/* =========================================================
   COMPONENT
========================================================= */

export default function Overview() {
  const [
    websites,
    setWebsites,
  ] = useState<Website[]>([]);

  const [
    selectedWebsiteId,
    setSelectedWebsiteId,
  ] = useState<number | null>(
    null,
  );

  const [
    report,
    setReport,
  ] = useState<GA4Report | null>(
    null,
  );

  const [
    gaConnected,
    setGaConnected,
  ] = useState(false);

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
  ] = useState(
    getDefaultStartDate(),
  );

  const [
    endDate,
    setEndDate,
  ] = useState(
    getDefaultEndDate(),
  );

  /* =======================================================
     LOAD WEBSITES + GA STATUS
  ======================================================= */

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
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
          status.connected,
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
          "Dashboard loading error:",
          err,
        );

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  /* =======================================================
     LOAD GA4 REPORT
  ======================================================= */

  useEffect(() => {
    if (
      !selectedWebsiteId ||
      !gaConnected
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
          "GA4 report error:",
          err,
        );

        setReport(null);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load Google Analytics report.",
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
    selectedWebsiteId,
    startDate,
    endDate,
    gaConnected,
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
     RENDER
  ======================================================= */

  return (
    <div className="overview-page">

      {/* ===================================================
          HEADER
      =================================================== */}

      <div className="overview-header">

        <div className="overview-title">

          <h1>
            Overview
          </h1>

          <p>
            Monitor your website health
            and Google Analytics data.
          </p>

        </div>

        <div className="overview-date-range">

          <div className="date-field">

            <label>
              Start Date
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

          <span className="date-arrow">
            →
          </span>

          <div className="date-field">

            <label>
              End Date
            </label>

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

          </div>

        </div>

      </div>

      {/* ===================================================
          ERROR
      =================================================== */}

      {error && (
        <div className="overview-error">

          <span>
            !
          </span>

          {error}

        </div>
      )}

      {/* ===================================================
          WEBSITE ANALYZER
      =================================================== */}

      <WebsiteAnalyzer />

      {/* ===================================================
          YOUR WEBSITES
      =================================================== */}

      <section className="overview-section">

        <div className="overview-section-header">

          <div>

            <h2>
              Your Websites
            </h2>

            <p>
              Select a website to view
              its Google Analytics data.
            </p>

          </div>

          <span className="section-count">

            {websites.length} website
            {websites.length !== 1
              ? "s"
              : ""}

          </span>

        </div>

        {/* LOADING */}

        {loading ? (

          <div className="overview-loading">

            <div className="overview-spinner" />

            Loading websites...

          </div>

        ) : websites.length === 0 ? (

          /* EMPTY */

          <div className="overview-empty">

            <div className="empty-state-icon">
              +
            </div>

            <h3>
              No websites analyzed yet
            </h3>

            <p>
              Use the Website Analyzer
              above to add your first
              website.
            </p>

          </div>

        ) : (

          /* WEBSITE CARDS */

          <div className="overview-websites">

            {websites.map(
              (website) => {

                const isSelected =
                  selectedWebsiteId ===
                  website.id;

                return (
                  <button
                    key={website.id}
                    type="button"
                    onClick={() =>
                      setSelectedWebsiteId(
                        website.id,
                      )
                    }
                    className={
                      isSelected
                        ? "website-card active"
                        : "website-card"
                    }
                  >

                    <div className="website-card-top">

                      <div className="website-icon">

                        {website.domain
                          ?.charAt(0)
                          .toUpperCase() ||
                          "W"}

                      </div>

                      <div className="website-card-info">

                        <strong>
                          {website.domain}
                        </strong>

                        <span>
                          {website.url}
                        </span>

                      </div>

                      {isSelected && (
                        <div className="selected-check">
                          ✓
                        </div>
                      )}

                    </div>

                    <div className="website-card-bottom">

                      {website.latestAnalysis && (
                        <span className="website-score">

                          <small>
                            Website Score
                          </small>

                          <strong>
                            {
                              website
                                .latestAnalysis
                                .overallScore
                            }
                            /100
                          </strong>

                        </span>
                      )}

                      {website.googleAnalyticsPropertyId && (
                        <span className="ga-connected-badge">

                          <span>
                            ✓
                          </span>

                          GA4 Connected

                        </span>
                      )}

                    </div>

                  </button>
                );
              },
            )}

          </div>
        )}

      </section>

      {/* ===================================================
          GOOGLE ANALYTICS
      =================================================== */}

      <section className="overview-section">

        <div className="overview-section-header">

          <div>

            <h2>
              Google Analytics
            </h2>

            <p>
              Real Google Analytics 4
              data for your selected
              website.
            </p>

          </div>

          <span
            className={
              gaConnected
                ? "connection-status connected"
                : "connection-status disconnected"
            }
          >

            <span />

            {gaConnected
              ? "Connected"
              : "Not Connected"}

          </span>

        </div>

        {/* =================================================
            NOT CONNECTED
        ================================================= */}

        {!gaConnected ? (

          <div className="overview-empty">

            <div className="empty-state-icon">
              !
            </div>

            <h3>
              Google Analytics is not
              connected
            </h3>

            <p>
              Connect your Google
              Analytics account from
              Settings to see real GA4
              traffic data here.
            </p>

          </div>

        ) : !selectedWebsite ? (

          /* =================================================
             NO WEBSITE
          ================================================= */

          <div className="overview-empty">

            <h3>
              Select a website first
            </h3>

            <p>
              Select one of your websites
              above to view its analytics.
            </p>

          </div>

        ) : reportLoading ? (

          /* =================================================
             REPORT LOADING
          ================================================= */

          <div className="overview-loading large">

            <div className="overview-spinner" />

            <span>
              Loading Google Analytics
              data...
            </span>

          </div>

        ) : !report ? (

          /* =================================================
             NO REPORT
          ================================================= */

          <div className="overview-empty">

            <div className="empty-state-icon">
              !
            </div>

            <h3>
              No Google Analytics report
            </h3>

            <p>
              Make sure a GA4 property is
              connected to this website.
            </p>

          </div>

        ) : (

          /* =================================================
             REPORT
          ================================================= */

          <>

            {/* SELECTED WEBSITE */}

            <div className="overview-selected-website">

              <div className="selected-website-left">

                <div className="selected-website-icon">

                  {selectedWebsite.domain
                    ?.charAt(0)
                    .toUpperCase() ||
                    "W"}

                </div>

                <div>

                  <strong>
                    {selectedWebsite.domain}
                  </strong>

                  <span>
                    {selectedWebsite.url}
                  </span>

                </div>

              </div>

              <span className="selected-date-label">

                {report.startDate}
                {" → "}
                {report.endDate}

              </span>

            </div>

            {/* =================================================
                STATS
            ================================================= */}

            <div className="overview-stats-grid">

              <div className="overview-stat-card">

                <span>
                  Active Users
                </span>

                <strong>
                  {formatNumber(
                    report.totals
                      .activeUsers,
                  )}
                </strong>

              </div>

              <div className="overview-stat-card">

                <span>
                  New Users
                </span>

                <strong>
                  {formatNumber(
                    report.totals
                      .newUsers,
                  )}
                </strong>

              </div>

              <div className="overview-stat-card">

                <span>
                  Sessions
                </span>

                <strong>
                  {formatNumber(
                    report.totals
                      .sessions,
                  )}
                </strong>

              </div>

              <div className="overview-stat-card">

                <span>
                  Page Views
                </span>

                <strong>
                  {formatNumber(
                    report.totals
                      .screenPageViews,
                  )}
                </strong>

              </div>

              <div className="overview-stat-card">

                <span>
                  Bounce Rate
                </span>

                <strong>
                  {formatPercentage(
                    report.totals
                      .bounceRate,
                  )}
                </strong>

              </div>

              <div className="overview-stat-card">

                <span>
                  Avg. Session
                </span>

                <strong>
                  {formatDuration(
                    report.totals
                      .averageSessionDuration,
                  )}
                </strong>

              </div>

            </div>

            {/* =================================================
                DAILY TRAFFIC
            ================================================= */}

            <div className="overview-ga-table">

              <div className="overview-table-header">

                <div>

                  <h3>
                    Daily Traffic
                  </h3>

                  <p>
                    Website traffic for the
                    selected date range.
                  </p>

                </div>

              </div>

              {report.rows.length === 0 ? (

                <div className="table-empty">

                  No data available for
                  this date range.

                </div>

              ) : (

                <div className="overview-table-wrapper">

                  <table>

                    <thead>

                      <tr>

                        <th>
                          Date
                        </th>

                        <th>
                          Active Users
                        </th>

                        <th>
                          New Users
                        </th>

                        <th>
                          Sessions
                        </th>

                        <th>
                          Page Views
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {report.rows.map(
                        (row) => (

                          <tr
                            key={
                              row.date
                            }
                          >

                            <td>
                              <strong>
                                {row.date}
                              </strong>
                            </td>

                            <td>
                              {formatNumber(
                                row.activeUsers,
                              )}
                            </td>

                            <td>
                              {formatNumber(
                                row.newUsers,
                              )}
                            </td>

                            <td>
                              {formatNumber(
                                row.sessions,
                              )}
                            </td>

                            <td>
                              {formatNumber(
                                row.screenPageViews,
                              )}
                            </td>

                          </tr>

                        ),
                      )}

                    </tbody>

                  </table>

                </div>

              )}

            </div>

          </>

        )}

      </section>

    </div>
  );
}
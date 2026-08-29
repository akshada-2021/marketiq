import { useState } from "react";
import type { FormEvent } from "react";

import {
  analyzeWebsite,
  type WebsiteAnalysisResponse,
} from "../../services/websiteAnalyzerService";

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
    return "—";
  }

  return new Intl.NumberFormat(
    "en-US",
  ).format(value);
}

function formatLoadTime(
  value: number | null | undefined,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  return `${value.toFixed(2)}s`;
}

function formatPageSize(
  value: number | null | undefined,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(
      value / 1024
    ).toFixed(1)} KB`;
  }

  return `${(
    value /
    (1024 * 1024)
  ).toFixed(2)} MB`;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function WebsiteAnalyzer() {
  const [websiteUrl, setWebsiteUrl] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [result, setResult] =
    useState<
      WebsiteAnalysisResponse["data"] | null
    >(null);

  /* =======================================================
     ANALYZE
  ======================================================= */

  async function handleAnalyze(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");
    setResult(null);

    let url =
      websiteUrl.trim();

    if (!url) {
      setError(
        "Please enter a website URL.",
      );

      return;
    }

    /*
     * Automatically add HTTPS
     * when user enters example.com
     */

    if (
      !url.startsWith("http://") &&
      !url.startsWith("https://")
    ) {
      url = `https://${url}`;
    }

    /*
     * Frontend URL validation
     */

    try {
      new URL(url);
    } catch {
      setError(
        "Please enter a valid website URL.",
      );

      return;
    }

    setLoading(true);

    try {
      const response =
        await analyzeWebsite(url);

      if (!response.success) {
        throw new Error(
          response.message ||
            "Website analysis failed.",
        );
      }

      if (!response.data) {
        throw new Error(
          "No analysis data was returned.",
        );
      }

      setResult(response.data);
    } catch (err) {
      console.error(
        "Website analysis error:",
        err,
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to analyze website.",
      );
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section className="website-analyzer">
      <div className="website-analyzer-header">
        <div>
          <h2>
            Website Analyzer
          </h2>

          <p>
            Analyze the basic SEO,
            performance, technical,
            and content health of any
            publicly accessible website.
          </p>
        </div>
      </div>

      {/* ===================================================
          FORM
      =================================================== */}

      <form
        className="website-analyzer-form"
        onSubmit={handleAnalyze}
      >
        <input
          type="text"
          value={websiteUrl}
          onChange={(event) =>
            setWebsiteUrl(
              event.target.value,
            )
          }
          placeholder="https://example.com"
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Analyzing..."
            : "Analyze Website"}
        </button>
      </form>

      {/* ===================================================
          ERROR
      =================================================== */}

      {error && (
        <div className="website-analyzer-error">
          {error}
        </div>
      )}

      {/* ===================================================
          LOADING
      =================================================== */}

      {loading && (
        <div className="website-analyzer-loading">
          <div className="website-analyzer-spinner" />

          <p>
            Fetching website and
            analyzing HTML...
          </p>
        </div>
      )}

      {/* ===================================================
          RESULT
      =================================================== */}

      {result && (
        <div className="website-analysis-result">
          {/* Website */}

          <div className="website-analysis-website">
            <div>
              <span>
                Website
              </span>

              <strong>
                {result.website.domain}
              </strong>
            </div>

            <a
              href={result.website.url}
              target="_blank"
              rel="noreferrer"
            >
              Visit Website
            </a>
          </div>

          {/* Overall */}

          <div className="website-analysis-overall">
            <div>
              <span>
                Overall Score
              </span>

              <strong>
                {result.analysis.overallScore}
                /100
              </strong>
            </div>
          </div>

          {/* Scores */}

          <div className="website-analysis-score-grid">
            <div className="website-analysis-card">
              <span>
                SEO
              </span>

              <strong>
                {
                  result.analysis.scores
                    .seo
                }
                /100
              </strong>
            </div>

            <div className="website-analysis-card">
              <span>
                Performance
              </span>

              <strong>
                {
                  result.analysis.scores
                    .performance
                }
                /100
              </strong>
            </div>

            <div className="website-analysis-card">
              <span>
                Technical
              </span>

              <strong>
                {
                  result.analysis.scores
                    .technical
                }
                /100
              </strong>
            </div>

            <div className="website-analysis-card">
              <span>
                Content
              </span>

              <strong>
                {
                  result.analysis.scores
                    .content
                }
                /100
              </strong>
            </div>
          </div>

          {/* Metrics */}

          <div className="website-analysis-metrics">
            <h3>
              Website Metrics
            </h3>

            <div className="website-analysis-metric-grid">
              <div>
                <span>
                  Status Code
                </span>

                <strong>
                  {result.analysis.metrics
                    .statusCode ?? "—"}
                </strong>
              </div>

              <div>
                <span>
                  Load Time
                </span>

                <strong>
                  {formatLoadTime(
                    result.analysis.metrics
                      .loadTime,
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Page Size
                </span>

                <strong>
                  {formatPageSize(
                    result.analysis.metrics
                      .pageSize,
                  )}
                </strong>
              </div>

              <div>
                <span>
                  HTTPS
                </span>

                <strong>
                  {result.analysis.metrics
                    .https
                    ? "Yes"
                    : "No"}
                </strong>
              </div>

              <div>
                <span>
                  Mobile Friendly
                </span>

                <strong>
                  {result.analysis.metrics
                    .mobileFriendly
                    ? "Yes"
                    : "No"}
                </strong>
              </div>

              <div>
                <span>
                  Title
                </span>

                <strong>
                  {result.analysis.metrics
                    .titlePresent
                    ? "Present"
                    : "Missing"}
                </strong>
              </div>

              <div>
                <span>
                  Meta Description
                </span>

                <strong>
                  {result.analysis.metrics
                    .metaDescription
                    ? "Present"
                    : "Missing"}
                </strong>
              </div>

              <div>
                <span>
                  H1
                </span>

                <strong>
                  {result.analysis.metrics
                    .h1Present
                    ? "Present"
                    : "Missing"}
                </strong>
              </div>

              <div>
                <span>
                  Images
                </span>

                <strong>
                  {formatNumber(
                    result.analysis.metrics
                      .imageCount,
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Images Without Alt
                </span>

                <strong>
                  {formatNumber(
                    result.analysis.metrics
                      .imagesWithoutAlt,
                  )}
                </strong>
              </div>

              <div>
                <span>
                  Word Count
                </span>

                <strong>
                  {formatNumber(
                    result.analysis.metrics
                      .wordCount,
                  )}
                </strong>
              </div>
            </div>
          </div>

          {/* Date */}

          <div className="website-analysis-date">
            Analyzed at{" "}
            {new Date(
              result.analysis.analyzedAt,
            ).toLocaleString()}
          </div>
        </div>
      )}
    </section>
  );
}
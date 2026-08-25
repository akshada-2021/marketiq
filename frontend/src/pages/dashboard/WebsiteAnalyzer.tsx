import { useState } from "react";

/* ========================================
   TYPES
======================================== */

interface AnalysisData {
  website: {
    id: number;
    url: string;
    domain: string;
  };

  analysis: {
    id: number;
    overallScore: number;

    scores: {
      seo: number;
      performance: number;
      technical: number;
      content: number;
    };

    metrics: {
      statusCode: number;
      loadTime: number;
      pageSize: number;
      https: boolean;
      mobileFriendly: boolean;
      titlePresent: boolean;
      metaDescription: boolean;
      h1Present: boolean;
      imageCount: number;
      imagesWithoutAlt: number;
      wordCount: number;
    };

    analyzedAt: string;
  };
}

interface ApiResponse {
  success: boolean;
  message: string;
  data?: AnalysisData;
}

/* ========================================
   PROPS
======================================== */

export interface WebsiteAnalyzerProps {
  startDate?: string;
  endDate?: string;
}

/* ========================================
   WEBSITE ANALYZER
======================================== */

export default function WebsiteAnalyzer({
  startDate,
  endDate,
}: WebsiteAnalyzerProps) {
  const [websiteUrl, setWebsiteUrl] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [result, setResult] =
    useState<AnalysisData | null>(null);

  /* ========================================
     GET AUTH TOKEN
  ======================================== */

  const getToken = (): string | null => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken")
    );
  };

  /* ========================================
     FORMAT URL
  ======================================== */

  const formatUrl = (value: string): string => {
    let url = value.trim();

    if (
      !url.startsWith("http://") &&
      !url.startsWith("https://")
    ) {
      url = `https://${url}`;
    }

    return url;
  };

  /* ========================================
     FORMAT PAGE SIZE
  ======================================== */

  const formatPageSize = (bytes: number): string => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  /* ========================================
     ANALYZE WEBSITE
  ======================================== */

  const handleAnalyze = async (): Promise<void> => {
    setError("");
    setResult(null);

    /* ----------------------------------------
       VALIDATE URL
    ---------------------------------------- */

    if (!websiteUrl.trim()) {
      setError("Please enter a website URL.");
      return;
    }

    const normalizedUrl = formatUrl(websiteUrl);

    try {
      new URL(normalizedUrl);
    } catch {
      setError("Please enter a valid website URL.");
      return;
    }

    /* ----------------------------------------
       GET TOKEN
    ---------------------------------------- */

    const token = getToken();

    if (!token) {
      setError(
        "Authentication token not found. Please login again."
      );
      return;
    }

    /* ----------------------------------------
       API REQUEST
    ---------------------------------------- */

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/website-analyzer/analyze",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            url: normalizedUrl,
            startDate,
            endDate,
          }),
        }
      );

      const data: ApiResponse = await response.json();

      console.log("WEBSITE ANALYSIS RESPONSE:", data);

      /* ----------------------------------------
         HTTP ERROR
      ---------------------------------------- */

      if (!response.ok) {
        throw new Error(
          data.message || "Website analysis failed."
        );
      }

      /* ----------------------------------------
         API ERROR
      ---------------------------------------- */

      if (!data.success || !data.data) {
        throw new Error(
          data.message || "Website analysis failed."
        );
      }

      /* ----------------------------------------
         SUCCESS
      ---------------------------------------- */

      setResult(data.data);
    } catch (err) {
      console.error(
        "Website analysis error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Failed to analyze website."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ========================================
     ENTER KEY
  ======================================== */

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ): void => {
    if (
      event.key === "Enter" &&
      !loading
    ) {
      handleAnalyze();
    }
  };

  /* ========================================
     RENDER
  ======================================== */

  return (
    <div className="website-analyzer">

      {/* ====================================
          HEADER
      ==================================== */}

      <div className="website-analyzer-header">

        <div className="website-analyzer-title">

          <div className="website-analyzer-icon">
            🔍
          </div>

          <div>
            <h2>
              Website Analyzer
            </h2>

            <p>
              Analyze your website&apos;s SEO,
              performance, technical health,
              and content.
            </p>
          </div>

        </div>

      </div>

      {/* ====================================
          DATE INFORMATION
      ==================================== */}

      {(startDate || endDate) && (
        <div className="analysis-date-range">

          <span>
            📅
          </span>

          <span>
            Analysis period:
          </span>

          <strong>
            {startDate || "Start"}{" "}
            →{" "}
            {endDate || "End"}
          </strong>

        </div>
      )}

      {/* ====================================
          FORM
      ==================================== */}

      <div className="website-analyzer-form">

        <div className="website-url-wrapper">

          <span className="url-icon">
            🌐
          </span>

          <input
            className="website-analyzer-input"
            type="text"
            value={websiteUrl}
            onChange={(event) =>
              setWebsiteUrl(
                event.target.value
              )
            }
            onKeyDown={handleKeyDown}
            placeholder="https://example.com"
            disabled={loading}
          />

        </div>

        <button
          className="website-analyzer-button"
          type="button"
          onClick={handleAnalyze}
          disabled={loading}
        >

          {loading ? (
            <>
              <span className="analyzer-spinner" />
              Analyzing...
            </>
          ) : (
            <>
              Analyze Website

              <span className="analyze-arrow">
                →
              </span>
            </>
          )}

        </button>

      </div>

      {/* ====================================
          FEATURES
      ==================================== */}

      {!result &&
        !loading &&
        !error && (
          <div className="analyzer-features">

            <div className="analyzer-feature">
              <span>✓</span>
              SEO Analysis
            </div>

            <div className="analyzer-feature">
              <span>✓</span>
              Performance
            </div>

            <div className="analyzer-feature">
              <span>✓</span>
              Technical SEO
            </div>

            <div className="analyzer-feature">
              <span>✓</span>
              Content Analysis
            </div>

          </div>
        )}

      {/* ====================================
          ERROR
      ==================================== */}

      {error && (
        <div className="website-analyzer-error">

          <span>⚠</span>

          <span>
            {error}
          </span>

        </div>
      )}

      {/* ====================================
          LOADING MESSAGE
      ==================================== */}

      {loading && (
        <div className="analyzer-message">

          Analyzing your website. Please wait
          while MarketIQ checks the website.

        </div>
      )}

      {/* ====================================
          RESULT
      ==================================== */}

      {result && (
        <div className="website-analysis-result">

          {/* ==================================
              WEBSITE INFORMATION
          ================================== */}

          <div className="analysis-website-info">

            <div className="analysis-website-info-left">

              <span className="analysis-website-label">
                Analyzed Website
              </span>

              <h3 className="analysis-website-domain">
                {result.website.domain}
              </h3>

              <p className="analysis-website-url">
                {result.website.url}
              </p>

            </div>

            <div className="analysis-date">

              {new Date(
                result.analysis.analyzedAt
              ).toLocaleString()}

            </div>

          </div>

          {/* ==================================
              RESULT HEADER
          ================================== */}

          <div className="analysis-result-header">

            <div>

              <span className="analysis-label">
                ANALYSIS RESULT
              </span>

              <h3>
                Website performance overview
              </h3>

            </div>

            <div className="overall-score">

              <span>
                Overall Score
              </span>

              <strong>
                {result.analysis.overallScore}
              </strong>

              <small>
                /100
              </small>

            </div>

          </div>

          {/* ==================================
              SCORE GRID
          ================================== */}

          <div className="analysis-score-grid">

            <ScoreCard
              title="SEO"
              score={
                result.analysis.scores.seo
              }
            />

            <ScoreCard
              title="Performance"
              score={
                result.analysis.scores.performance
              }
            />

            <ScoreCard
              title="Technical"
              score={
                result.analysis.scores.technical
              }
            />

            <ScoreCard
              title="Content"
              score={
                result.analysis.scores.content
              }
            />

          </div>

          {/* ==================================
              METRICS
          ================================== */}

          <div className="analysis-metrics">

            <h3 className="analysis-metrics-title">
              Website Metrics
            </h3>

            <div className="analysis-metrics-grid">

              <MetricCard
                label="Status Code"
                value={
                  result.analysis.metrics
                    .statusCode
                }
                success={
                  result.analysis.metrics
                    .statusCode === 200
                }
              />

              <MetricCard
                label="Load Time"
                value={`${result.analysis.metrics.loadTime.toFixed(
                  3
                )} sec`}
                success={
                  result.analysis.metrics
                    .loadTime <= 2
                }
              />

              <MetricCard
                label="Page Size"
                value={formatPageSize(
                  result.analysis.metrics.pageSize
                )}
              />

              <MetricCard
                label="HTTPS"
                value={
                  result.analysis.metrics.https
                    ? "Enabled"
                    : "Not Enabled"
                }
                success={
                  result.analysis.metrics.https
                }
              />

              <MetricCard
                label="Mobile Friendly"
                value={
                  result.analysis.metrics
                    .mobileFriendly
                    ? "Yes"
                    : "No"
                }
                success={
                  result.analysis.metrics
                    .mobileFriendly
                }
              />

              <MetricCard
                label="Title"
                value={
                  result.analysis.metrics
                    .titlePresent
                    ? "Present"
                    : "Missing"
                }
                success={
                  result.analysis.metrics
                    .titlePresent
                }
              />

              <MetricCard
                label="Meta Description"
                value={
                  result.analysis.metrics
                    .metaDescription
                    ? "Present"
                    : "Missing"
                }
                success={
                  result.analysis.metrics
                    .metaDescription
                }
              />

              <MetricCard
                label="H1"
                value={
                  result.analysis.metrics
                    .h1Present
                    ? "Present"
                    : "Missing"
                }
                success={
                  result.analysis.metrics
                    .h1Present
                }
              />

              <MetricCard
                label="Images"
                value={
                  result.analysis.metrics
                    .imageCount
                }
              />

              <MetricCard
                label="Images Without Alt"
                value={
                  result.analysis.metrics
                    .imagesWithoutAlt
                }
                success={
                  result.analysis.metrics
                    .imagesWithoutAlt === 0
                }
              />

              <MetricCard
                label="Word Count"
                value={
                  result.analysis.metrics
                    .wordCount
                }
                success={
                  result.analysis.metrics
                    .wordCount >= 300
                }
              />

            </div>

          </div>

          {/* ==================================
              SUMMARY
          ================================== */}

          <div className="analysis-summary">

            <div className="analysis-summary-icon">
              ✓
            </div>

            <div className="analysis-summary-text">

              <strong>
                Website analysis completed
              </strong>

              <span>
                Your analysis has been
                successfully completed and
                saved to your MarketIQ account.
              </span>

            </div>

          </div>

        </div>
      )}

      {/* ====================================
          COMPONENT CSS
      ==================================== */}

      <style>{`

        .analysis-date-range {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 15px;
          margin-bottom: 15px;
          padding: 9px 12px;
          width: fit-content;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          color: #64748b;
          font-size: 12px;
        }

        .analysis-date-range strong {
          color: #334155;
        }

        .website-analyzer {
          width: 100%;
        }

        .website-analyzer-header {
          margin-bottom: 20px;
        }

        .website-analyzer-title {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .website-analyzer-icon {
          width: 45px;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #eef2ff;
          border-radius: 10px;
          font-size: 20px;
        }

        .website-analyzer-title h2 {
          margin: 0;
          color: #0f172a;
          font-size: 20px;
          font-weight: 800;
        }

        .website-analyzer-title p {
          margin: 5px 0 0;
          color: #64748b;
          font-size: 12px;
        }

        .website-analyzer-form {
          display: flex;
          gap: 12px;
          width: 100%;
        }

        .website-url-wrapper {
          position: relative;
          flex: 1;
        }

        .url-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 15px;
        }

        .website-analyzer-input {
          width: 100%;
          height: 46px;
          padding: 0 15px 0 42px;
          box-sizing: border-box;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          outline: none;
          background: white;
          color: #334155;
          font-size: 13px;
        }

        .website-analyzer-input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.08);
        }

        .website-analyzer-input:disabled {
          background: #f8fafc;
          cursor: not-allowed;
        }

        .website-analyzer-button {
          min-width: 165px;
          height: 46px;
          padding: 0 18px;
          border: none;
          border-radius: 9px;
          background: #4f46e5;
          color: white;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .website-analyzer-button:hover {
          background: #4338ca;
        }

        .website-analyzer-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .analyze-arrow {
          font-size: 17px;
        }

        .analyzer-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.4);
          border-top-color: white;
          border-radius: 50%;
          animation: analyzer-spin 0.7s linear infinite;
        }

        @keyframes analyzer-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .analyzer-features {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          margin-top: 16px;
        }

        .analyzer-feature {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #64748b;
          font-size: 11px;
        }

        .analyzer-feature span {
          color: #059669;
          font-weight: 800;
        }

        .website-analyzer-error {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 15px;
          padding: 12px 14px;
          border: 1px solid #fecaca;
          border-radius: 8px;
          background: #fef2f2;
          color: #dc2626;
          font-size: 12px;
        }

        .analyzer-message {
          margin-top: 15px;
          padding: 12px 14px;
          border-radius: 8px;
          background: #eef2ff;
          color: #4f46e5;
          font-size: 12px;
        }

        .website-analysis-result {
          margin-top: 25px;
        }

        .analysis-website-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 18px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .analysis-website-label {
          display: block;
          margin-bottom: 5px;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .analysis-website-domain {
          margin: 0;
          color: #0f172a;
          font-size: 17px;
        }

        .analysis-website-url {
          margin: 4px 0 0;
          color: #64748b;
          font-size: 11px;
          word-break: break-all;
        }

        .analysis-date {
          color: #94a3b8;
          font-size: 10px;
          text-align: right;
        }

        .analysis-result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-top: 18px;
          padding: 20px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .analysis-label {
          color: #6366f1;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .analysis-result-header h3 {
          margin: 5px 0 0;
          color: #0f172a;
          font-size: 16px;
        }

        .overall-score {
          display: flex;
          align-items: baseline;
          gap: 4px;
        }

        .overall-score span {
          margin-right: 5px;
          color: #64748b;
          font-size: 11px;
        }

        .overall-score strong {
          color: #059669;
          font-size: 32px;
          font-weight: 800;
        }

        .overall-score small {
          color: #94a3b8;
          font-size: 12px;
        }

        .analysis-score-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-top: 18px;
        }

        .analysis-score-card {
          padding: 18px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 11px;
        }

        .analysis-score-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .analysis-score-top > span {
          color: #475569;
          font-size: 12px;
          font-weight: 700;
        }

        .score-circle {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          font-size: 12px;
          font-weight: 800;
        }

        .score-good {
          background: #ecfdf5;
          color: #059669;
        }

        .score-average {
          background: #fffbeb;
          color: #d97706;
        }

        .score-poor {
          background: #fef2f2;
          color: #dc2626;
        }

        .score-progress {
          width: 100%;
          height: 6px;
          margin-top: 15px;
          overflow: hidden;
          background: #f1f5f9;
          border-radius: 10px;
        }

        .score-progress-bar {
          height: 100%;
          border-radius: 10px;
        }

        .score-progress-bar.score-good {
          background: #10b981;
        }

        .score-progress-bar.score-average {
          background: #f59e0b;
        }

        .score-progress-bar.score-poor {
          background: #ef4444;
        }

        .analysis-metrics {
          margin-top: 18px;
          padding: 20px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .analysis-metrics-title {
          margin: 0 0 16px;
          color: #0f172a;
          font-size: 15px;
        }

        .analysis-metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }

        .analysis-metric-card {
          min-height: 70px;
          padding: 13px;
          box-sizing: border-box;
          border: 1px solid #f1f5f9;
          border-radius: 8px;
          background: #fafafa;
        }

        .analysis-metric-label {
          display: block;
          margin-bottom: 7px;
          color: #94a3b8;
          font-size: 10px;
        }

        .analysis-metric-value {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
        }

        .metric-success {
          color: #059669;
        }

        .metric-warning {
          color: #dc2626;
        }

        .metric-neutral {
          color: #334155;
        }

        .analysis-summary {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 18px;
          padding: 15px;
          border: 1px solid #bbf7d0;
          border-radius: 10px;
          background: #f0fdf4;
        }

        .analysis-summary-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          background: #dcfce7;
          color: #16a34a;
          font-weight: 800;
        }

        .analysis-summary-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .analysis-summary-text strong {
          color: #166534;
          font-size: 12px;
        }

        .analysis-summary-text span {
          color: #64748b;
          font-size: 11px;
        }

        @media (max-width: 1000px) {

          .analysis-score-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .analysis-metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }

        }

        @media (max-width: 650px) {

          .website-analyzer-form {
            flex-direction: column;
          }

          .website-analyzer-button {
            width: 100%;
          }

          .analysis-website-info,
          .analysis-result-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .analysis-date {
            text-align: left;
          }

          .analysis-score-grid,
          .analysis-metrics-grid {
            grid-template-columns: 1fr;
          }

          .overall-score {
            width: 100%;
          }

          .analyzer-features {
            flex-direction: column;
            gap: 8px;
          }

          .analysis-date-range {
            width: 100%;
            box-sizing: border-box;
          }

        }

      `}</style>

    </div>
  );
}

/* ========================================
   SCORE CARD
======================================== */

interface ScoreCardProps {
  title: string;
  score: number;
}

function ScoreCard({
  title,
  score,
}: ScoreCardProps) {

  /*
   * IMPORTANT:
   * getScoreClass() is NOT used anymore.
   *
   * The class is calculated directly here,
   * so TypeScript will not show:
   *
   * 'getScoreClass' is declared but its
   * value is never read.
   */

  const scoreClass =
    score >= 80
      ? "score-good"
      : score >= 60
        ? "score-average"
        : "score-poor";

  const safeScore = Math.min(
    Math.max(score, 0),
    100
  );

  return (
    <div className="analysis-score-card">

      <div className="analysis-score-top">

        <span>
          {title}
        </span>

        <div
          className={`score-circle ${scoreClass}`}
        >
          {score}
        </div>

      </div>

      <div className="score-progress">

        <div
          className={`score-progress-bar ${scoreClass}`}
          style={{
            width: `${safeScore}%`,
          }}
        />

      </div>

    </div>
  );
}

/* ========================================
   METRIC CARD
======================================== */

interface MetricCardProps {
  label: string;
  value: string | number;
  success?: boolean;
}

function MetricCard({
  label,
  value,
  success,
}: MetricCardProps) {

  let valueClass = "metric-neutral";

  if (success === true) {
    valueClass = "metric-success";
  }

  if (success === false) {
    valueClass = "metric-warning";
  }

  return (
    <div className="analysis-metric-card">

      <span className="analysis-metric-label">
        {label}
      </span>

      <strong
        className={`analysis-metric-value ${valueClass}`}
      >

        {success !== undefined && (
          <span>
            {success ? "✓" : "!"}
          </span>
        )}

        {value}

      </strong>

    </div>
  );
}
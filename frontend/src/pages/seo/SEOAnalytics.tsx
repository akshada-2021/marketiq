import {
  Search,
  TrendingUp,
  MousePointerClick,
  Globe,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

export default function SEOAnalytics() {
  return (
    <div className="seo-page">

      {/* Header */}

      <div className="seo-header">

        <div>
          <h1>SEO Analytics</h1>

          <p>
            Monitor your search performance,
            rankings and organic traffic.
          </p>
        </div>

        <button className="seo-period">
          Last 30 Days ▾
        </button>

      </div>


      {/* Stats */}

      <div className="seo-stats">

        <div className="seo-card">

          <div className="seo-card-top">
            <span>Organic Traffic</span>

            <div className="seo-icon blue">
              <Globe />
            </div>
          </div>

          <h2>128,450</h2>

          <p className="positive">
            <ArrowUp />
            18.4%
            <span>vs last month</span>
          </p>

        </div>


        <div className="seo-card">

          <div className="seo-card-top">
            <span>Keywords Ranking</span>

            <div className="seo-icon purple">
              <Search />
            </div>
          </div>

          <h2>4,826</h2>

          <p className="positive">
            <ArrowUp />
            12.7%
            <span>vs last month</span>
          </p>

        </div>


        <div className="seo-card">

          <div className="seo-card-top">
            <span>Average Position</span>

            <div className="seo-icon green">
              <TrendingUp />
            </div>
          </div>

          <h2>8.42</h2>

          <p className="positive">
            <ArrowUp />
            2.3%
            <span>improvement</span>
          </p>

        </div>


        <div className="seo-card">

          <div className="seo-card-top">
            <span>Click Through Rate</span>

            <div className="seo-icon orange">
              <MousePointerClick />
            </div>
          </div>

          <h2>6.84%</h2>

          <p className="negative">
            <ArrowDown />
            0.8%
            <span>vs last month</span>
          </p>

        </div>

      </div>


      {/* Chart */}

      <div className="seo-chart-card">

        <div className="seo-section-header">

          <div>
            <h2>Organic Traffic</h2>

            <p>
              Search traffic performance over time
            </p>
          </div>

          <span className="chart-value">
            128.4K
          </span>

        </div>


        <div className="seo-chart">

          <div className="chart-line"></div>

          <div className="chart-point p1"></div>
          <div className="chart-point p2"></div>
          <div className="chart-point p3"></div>
          <div className="chart-point p4"></div>
          <div className="chart-point p5"></div>

        </div>

      </div>


      {/* Keywords */}

      <div className="seo-table-card">

        <div className="seo-section-header">

          <div>
            <h2>Top Keywords</h2>

            <p>
              Your highest performing search keywords
            </p>
          </div>

          <button>
            View All
          </button>

        </div>


        <div className="seo-table">

          <div className="seo-table-row seo-table-head">
            <span>Keyword</span>
            <span>Position</span>
            <span>Traffic</span>
            <span>Change</span>
          </div>


          {[
            ["marketing analytics", "2", "24,820", "+12%"],
            ["marketing intelligence", "4", "18,420", "+8%"],
            ["seo analytics tools", "6", "14,820", "+15%"],
            ["digital marketing", "9", "11,420", "-3%"],
          ].map((item) => (

            <div
              className="seo-table-row"
              key={item[0]}
            >

              <strong>
                {item[0]}
              </strong>

              <span>
                #{item[1]}
              </span>

              <span>
                {item[2]}
              </span>

              <span className={
                item[3].startsWith("+")
                  ? "positive"
                  : "negative"
              }>
                {item[3]}
              </span>

            </div>

          ))}

        </div>

      </div>


      {/* =========================================
          PAGE CSS
      ========================================= */}

      <style>{`

        .seo-page {
          padding: 30px;
          background: #f8fafc;
          min-height: calc(100vh - 70px);
        }

        .seo-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .seo-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
          font-weight: 800;
        }

        .seo-header p {
          margin: 7px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .seo-period {
          padding: 10px 15px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: #475569;
          cursor: pointer;
        }

        .seo-stats {
          display: grid;
          grid-template-columns:
            repeat(4, 1fr);
          gap: 18px;
        }

        .seo-card {
          padding: 20px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow:
            0 4px 15px rgba(15,23,42,.04);
        }

        .seo-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #64748b;
          font-size: 12px;
        }

        .seo-card h2 {
          margin: 14px 0 8px;
          color: #0f172a;
          font-size: 25px;
        }

        .seo-icon {
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
        }

        .seo-icon svg {
          width: 17px;
        }

        .blue {
          background: #eff6ff;
          color: #2563eb;
        }

        .purple {
          background: #f5f3ff;
          color: #7c3aed;
        }

        .green {
          background: #ecfdf5;
          color: #059669;
        }

        .orange {
          background: #fff7ed;
          color: #ea580c;
        }

        .positive {
          color: #059669 !important;
        }

        .negative {
          color: #dc2626 !important;
        }

        .positive,
        .negative {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
        }

        .positive svg,
        .negative svg {
          width: 13px;
        }

        .positive span,
        .negative span {
          color: #94a3b8;
          margin-left: 4px;
        }

        .seo-chart-card,
        .seo-table-card {
          margin-top: 20px;
          padding: 22px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .seo-section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .seo-section-header h2 {
          margin: 0;
          color: #0f172a;
          font-size: 16px;
        }

        .seo-section-header p {
          margin: 5px 0 0;
          color: #94a3b8;
          font-size: 11px;
        }

        .chart-value {
          color: #2563eb;
          font-size: 18px;
          font-weight: 700;
        }

        .seo-chart {
          position: relative;
          height: 240px;
          margin-top: 25px;
          border-bottom: 1px solid #e2e8f0;
          background:
            repeating-linear-gradient(
              to bottom,
              transparent,
              transparent 47px,
              #f1f5f9 48px
            );
        }

        .chart-line {
          position: absolute;
          left: 3%;
          right: 3%;
          bottom: 35px;
          height: 150px;
          border-top: 3px solid #6366f1;
          transform: skewY(-5deg);
        }

        .chart-point {
          position: absolute;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #6366f1;
          border: 3px solid white;
          box-shadow: 0 0 0 2px #6366f1;
        }

        .p1 {
          left: 10%;
          top: 67%;
        }

        .p2 {
          left: 30%;
          top: 58%;
        }

        .p3 {
          left: 50%;
          top: 62%;
        }

        .p4 {
          left: 70%;
          top: 38%;
        }

        .p5 {
          left: 90%;
          top: 25%;
        }

        .seo-section-header button {
          padding: 8px 12px;
          border: none;
          background: #eef2ff;
          color: #4f46e5;
          border-radius: 7px;
          cursor: pointer;
          font-size: 11px;
        }

        .seo-table {
          margin-top: 20px;
        }

        .seo-table-row {
          display: grid;
          grid-template-columns:
            2fr 1fr 1fr 1fr;
          align-items: center;
          padding: 14px 8px;
          border-bottom: 1px solid #f1f5f9;
          color: #64748b;
          font-size: 12px;
        }

        .seo-table-row strong {
          color: #334155;
        }

        .seo-table-head {
          color: #94a3b8;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
        }

        @media (max-width: 1000px) {
          .seo-stats {
            grid-template-columns:
              repeat(2, 1fr);
          }
        }

        @media (max-width: 600px) {
          .seo-page {
            padding: 18px;
          }

          .seo-header {
            align-items: flex-start;
            flex-direction: column;
            gap: 15px;
          }

          .seo-stats {
            grid-template-columns: 1fr;
          }

          .seo-table-row {
            grid-template-columns:
              2fr 1fr 1fr;
          }

          .seo-table-row span:last-child {
            display: none;
          }
        }

      `}</style>

    </div>
  );
}
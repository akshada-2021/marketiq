export default function ContentIntelligence() {
  return (
    <div className="content-page">

      <div className="content-header">
        <div>
          <h1>Content Intelligence</h1>

          <p>
            Analyze your content performance and
            discover new opportunities.
          </p>
        </div>

        <button>
          + Create Content
        </button>
      </div>


      <div className="content-stats">

        <div>
          <span>Total Content</span>
          <strong>1,284</strong>
          <small>↑ 14.2%</small>
        </div>

        <div>
          <span>Published</span>
          <strong>942</strong>
          <small>↑ 8.6%</small>
        </div>

        <div>
          <span>Avg. Engagement</span>
          <strong>7.84%</strong>
          <small>↑ 12.4%</small>
        </div>

        <div>
          <span>Content Score</span>
          <strong>86/100</strong>
          <small>↑ 5.2%</small>
        </div>

      </div>


      <div className="content-layout">

        <div className="content-panel">

          <h2>Top Performing Content</h2>

          <p>
            Your highest performing content pieces
          </p>

          {[
            ["Marketing Analytics Guide", "94"],
            ["SEO Strategy 2026", "91"],
            ["Digital Marketing Trends", "88"],
            ["Content Marketing Guide", "84"],
          ].map(([title, score]) => (

            <div
              className="content-item"
              key={title}
            >

              <div className="content-item-icon">
                ◈
              </div>

              <div className="content-item-info">
                <strong>{title}</strong>
                <span>Article • 12.4K views</span>
              </div>

              <b>{score}</b>

            </div>

          ))}

        </div>


        <div className="content-panel">

          <h2>Content Health</h2>

          <p>
            Overall content quality
          </p>

          <div className="content-score">
            <strong>86</strong>
            <span>/100</span>
          </div>

          <div className="health-bar">
            <div />
          </div>

          <p className="health-text">
            Your content is performing well.
            Focus on improving older articles.
          </p>

        </div>

      </div>


      <style>{`

        .content-page {
          padding: 30px;
          min-height: 100vh;
          background: #f8fafc;
        }

        .content-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .content-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
        }

        .content-header p {
          margin-top: 7px;
          color: #64748b;
          font-size: 13px;
        }

        .content-header button {
          padding: 10px 15px;
          border: none;
          border-radius: 8px;
          background: #4f46e5;
          color: white;
          cursor: pointer;
        }

        .content-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }

        .content-stats > div {
          padding: 20px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .content-stats span {
          display: block;
          color: #64748b;
          font-size: 11px;
        }

        .content-stats strong {
          display: block;
          margin: 12px 0 7px;
          color: #0f172a;
          font-size: 25px;
        }

        .content-stats small {
          color: #059669;
          font-size: 11px;
        }

        .content-layout {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 20px;
          margin-top: 20px;
        }

        .content-panel {
          padding: 24px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .content-panel h2 {
          margin: 0;
          color: #0f172a;
          font-size: 16px;
        }

        .content-panel > p {
          color: #94a3b8;
          font-size: 11px;
        }

        .content-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid #f1f5f9;
        }

        .content-item-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #eef2ff;
          color: #6366f1;
        }

        .content-item-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .content-item-info strong {
          color: #334155;
          font-size: 12px;
        }

        .content-item-info span {
          color: #94a3b8;
          font-size: 10px;
        }

        .content-item b {
          color: #059669;
          font-size: 13px;
        }

        .content-score {
          display: flex;
          align-items: baseline;
          justify-content: center;
          margin: 30px 0 15px;
        }

        .content-score strong {
          color: #4f46e5;
          font-size: 52px;
        }

        .content-score span {
          color: #94a3b8;
        }

        .health-bar {
          height: 10px;
          background: #e2e8f0;
          border-radius: 20px;
          overflow: hidden;
        }

        .health-bar div {
          width: 86%;
          height: 100%;
          background: #4f46e5;
          border-radius: 20px;
        }

        .health-text {
          line-height: 1.6;
        }

        @media (max-width: 900px) {
          .content-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .content-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .content-page {
            padding: 18px;
          }

          .content-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }

          .content-stats {
            grid-template-columns: 1fr;
          }
        }

      `}</style>

    </div>
  );
}
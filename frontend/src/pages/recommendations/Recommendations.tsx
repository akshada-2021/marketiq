export default function Recommendations() {
  const recommendations = [
    {
      icon: "🚀",
      title: "Improve your SEO rankings",
      description:
        "12 high-value keywords are currently ranking between positions 11–20.",
      impact: "High Impact",
    },
    {
      icon: "📝",
      title: "Create more long-form content",
      description:
        "Your audience is engaging 42% more with detailed educational articles.",
      impact: "Medium Impact",
    },
    {
      icon: "📈",
      title: "Increase Google Ads budget",
      description:
        "Your paid search campaigns are delivering a strong 4.8x return on ad spend.",
      impact: "High Impact",
    },
    {
      icon: "🔄",
      title: "Refresh older content",
      description:
        "24 articles haven't been updated in more than six months.",
      impact: "Medium Impact",
    },
  ];

  return (
    <div className="recommendations-page">

      <div className="recommendations-header">

        <div>
          <h1>Recommendations</h1>

          <p>
            AI-powered recommendations to improve
            your marketing performance.
          </p>
        </div>

        <span className="ai-badge">
          ✦ AI Powered
        </span>

      </div>


      <div className="recommendations-list">

        {recommendations.map((item) => (

          <div
            className="recommendation-card"
            key={item.title}
          >

            <div className="recommendation-icon">
              {item.icon}
            </div>

            <div className="recommendation-content">

              <div className="recommendation-title">

                <h2>
                  {item.title}
                </h2>

                <span>
                  {item.impact}
                </span>

              </div>

              <p>
                {item.description}
              </p>

              <button>
                View Recommendation →
              </button>

            </div>

          </div>

        ))}

      </div>


      <style>{`

        .recommendations-page {
          padding: 30px;
          min-height: 100vh;
          background: #f8fafc;
        }

        .recommendations-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .recommendations-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
        }

        .recommendations-header p {
          margin-top: 7px;
          color: #64748b;
          font-size: 13px;
        }

        .ai-badge {
          padding: 8px 12px;
          border-radius: 20px;
          background: #eef2ff;
          color: #4f46e5;
          font-size: 10px;
          font-weight: 700;
        }

        .recommendations-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .recommendation-card {
          display: flex;
          gap: 18px;
          padding: 22px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          transition: .2s ease;
        }

        .recommendation-card:hover {
          transform: translateY(-2px);
          box-shadow:
            0 10px 25px rgba(15,23,42,.06);
        }

        .recommendation-icon {
          width: 45px;
          height: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 10px;
          background: #eef2ff;
          font-size: 20px;
        }

        .recommendation-content {
          flex: 1;
        }

        .recommendation-title {
          display: flex;
          justify-content: space-between;
          gap: 15px;
        }

        .recommendation-title h2 {
          margin: 0;
          color: #0f172a;
          font-size: 15px;
        }

        .recommendation-title span {
          color: #059669;
          font-size: 10px;
          font-weight: 700;
        }

        .recommendation-content p {
          margin: 8px 0 15px;
          color: #64748b;
          font-size: 11px;
          line-height: 1.6;
        }

        .recommendation-content button {
          padding: 8px 12px;
          border: none;
          border-radius: 7px;
          background: #f1f5f9;
          color: #4f46e5;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        @media (max-width: 600px) {
          .recommendations-page {
            padding: 18px;
          }

          .recommendations-header {
            align-items: flex-start;
            flex-direction: column;
            gap: 15px;
          }

          .recommendation-title {
            flex-direction: column;
          }
        }

      `}</style>

    </div>
  );
}
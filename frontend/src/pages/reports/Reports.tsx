export default function Reports() {
  const reports = [
    {
      name: "Monthly Marketing Report",
      date: "August 2026",
      type: "Marketing",
      status: "Ready",
    },
    {
      name: "SEO Performance Report",
      date: "August 2026",
      type: "SEO",
      status: "Ready",
    },
    {
      name: "Content Performance",
      date: "July 2026",
      type: "Content",
      status: "Ready",
    },
    {
      name: "Campaign Analysis",
      date: "July 2026",
      type: "Campaign",
      status: "Ready",
    },
  ];

  return (
    <div className="reports-page">

      <div className="reports-header">

        <div>
          <h1>Reports</h1>

          <p>
            Generate and manage your marketing
            intelligence reports.
          </p>
        </div>

        <button className="create-report">
          + Create Report
        </button>

      </div>


      <div className="reports-summary">

        <div>
          <span>Total Reports</span>
          <strong>24</strong>
        </div>

        <div>
          <span>This Month</span>
          <strong>8</strong>
        </div>

        <div>
          <span>Scheduled</span>
          <strong>5</strong>
        </div>

      </div>


      <div className="reports-card">

        <div className="reports-card-header">

          <h2>
            Recent Reports
          </h2>

          <button>
            Filter ▾
          </button>

        </div>


        <div className="reports-table">

          <div className="reports-row reports-head">
            <span>Report</span>
            <span>Date</span>
            <span>Type</span>
            <span>Status</span>
            <span>Action</span>
          </div>


          {reports.map((report) => (

            <div
              className="reports-row"
              key={report.name}
            >

              <strong>
                {report.name}
              </strong>

              <span>
                {report.date}
              </span>

              <span>
                {report.type}
              </span>

              <span className="report-status">
                {report.status}
              </span>

              <button>
                View
              </button>

            </div>

          ))}

        </div>

      </div>


      <style>{`

        .reports-page {
          padding: 30px;
          min-height: 100vh;
          background: #f8fafc;
        }

        .reports-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .reports-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
        }

        .reports-header p {
          margin-top: 7px;
          color: #64748b;
          font-size: 13px;
        }

        .create-report {
          padding: 10px 15px;
          border: none;
          border-radius: 8px;
          background: #4f46e5;
          color: white;
          cursor: pointer;
        }

        .reports-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .reports-summary div {
          padding: 20px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .reports-summary span {
          color: #64748b;
          font-size: 11px;
        }

        .reports-summary strong {
          display: block;
          margin-top: 10px;
          color: #0f172a;
          font-size: 25px;
        }

        .reports-card {
          margin-top: 20px;
          padding: 22px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow-x: auto;
        }

        .reports-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .reports-card-header h2 {
          margin: 0;
          color: #0f172a;
          font-size: 16px;
        }

        .reports-card-header button {
          padding: 7px 11px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: white;
          color: #64748b;
          cursor: pointer;
        }

        .reports-table {
          min-width: 700px;
          margin-top: 20px;
        }

        .reports-row {
          display: grid;
          grid-template-columns:
            2fr 1fr 1fr 1fr 70px;
          align-items: center;
          gap: 15px;
          padding: 15px 8px;
          border-bottom: 1px solid #f1f5f9;
          color: #64748b;
          font-size: 11px;
        }

        .reports-row strong {
          color: #334155;
        }

        .reports-head {
          color: #94a3b8;
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .report-status {
          color: #059669;
          font-weight: 600;
        }

        .reports-row button {
          padding: 6px 10px;
          border: none;
          border-radius: 6px;
          background: #eef2ff;
          color: #4f46e5;
          cursor: pointer;
        }

        @media (max-width: 600px) {
          .reports-page {
            padding: 18px;
          }

          .reports-header {
            align-items: flex-start;
            flex-direction: column;
            gap: 15px;
          }

          .reports-summary {
            grid-template-columns: 1fr;
          }
        }

      `}</style>

    </div>
  );
}
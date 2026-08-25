import { useEffect, useRef, useState } from "react";

export default function Marketing() {
  /* ========================================
     DATE FILTER STATE
  ======================================== */

  const [showDatePicker, setShowDatePicker] = useState(false);

  const [selectedPeriod, setSelectedPeriod] =
    useState("Last 30 Days");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const datePickerRef = useRef<HTMLDivElement>(null);

  /* ========================================
     CLOSE DATE PICKER WHEN CLICKING OUTSIDE
  ======================================== */

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(
          event.target as Node
        )
      ) {
        setShowDatePicker(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  /* ========================================
     DATE HELPERS
  ======================================== */

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const formatDisplayDate = (date: string) => {
    if (!date) return "";

    const formatted = new Date(
      `${date}T00:00:00`
    );

    return formatted.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  /* ========================================
     PRESET DATE HANDLER
  ======================================== */

  const handlePreset = (period: string) => {
    const today = new Date();

    if (period === "Today") {
      const todayFormatted = formatDate(today);

      setStartDate(todayFormatted);
      setEndDate(todayFormatted);
      setSelectedPeriod("Today");
      setShowDatePicker(false);

      return;
    }

    if (period === "Last 7 Days") {
      const start = new Date();

      start.setDate(
        today.getDate() - 6
      );

      setStartDate(formatDate(start));
      setEndDate(formatDate(today));
      setSelectedPeriod("Last 7 Days");
      setShowDatePicker(false);

      return;
    }

    if (period === "Last 30 Days") {
      const start = new Date();

      start.setDate(
        today.getDate() - 29
      );

      setStartDate(formatDate(start));
      setEndDate(formatDate(today));
      setSelectedPeriod("Last 30 Days");
      setShowDatePicker(false);

      return;
    }

    if (period === "Custom Range") {
      setSelectedPeriod("Custom Range");
    }
  };

  /* ========================================
     APPLY CUSTOM DATE RANGE
  ======================================== */

  const handleApplyDateRange = () => {
    if (!startDate || !endDate) {
      return;
    }

    setSelectedPeriod(
      `${formatDisplayDate(startDate)} - ${formatDisplayDate(
        endDate
      )}`
    );

    setShowDatePicker(false);
  };

  /* ========================================
     PAGE
  ======================================== */

  return (
    <div className="marketing-page">

      {/* ========================================
          HEADER
      ======================================== */}

      <div className="marketing-header">

        <div>

          <h1>
            Marketing Intelligence
          </h1>

          <p>
            Understand your campaign performance
            and marketing channels.
          </p>

        </div>


        {/* ========================================
            DATE FILTER
        ======================================== */}

        <div
          className="marketing-date-wrapper"
          ref={datePickerRef}
        >

          <button
            type="button"
            className="marketing-date-button"
            onClick={() =>
              setShowDatePicker(
                !showDatePicker
              )
            }
          >

            <span className="calendar-icon">
              📅
            </span>

            <span>
              {selectedPeriod}
            </span>

            <span className="date-arrow">
              ▾
            </span>

          </button>


          {/* ========================================
              DATE PICKER
          ======================================== */}

          {showDatePicker && (

            <div className="marketing-date-picker">

              <div className="date-picker-title">
                <strong>
                  Select Date Range
                </strong>

                <span>
                  Choose the period you want to analyze
                </span>
              </div>


              {/* PRESETS */}

              <div className="date-presets">

                <button
                  type="button"
                  onClick={() =>
                    handlePreset("Today")
                  }
                  className={
                    selectedPeriod === "Today"
                      ? "active"
                      : ""
                  }
                >
                  Today
                </button>


                <button
                  type="button"
                  onClick={() =>
                    handlePreset("Last 7 Days")
                  }
                  className={
                    selectedPeriod ===
                    "Last 7 Days"
                      ? "active"
                      : ""
                  }
                >
                  Last 7 Days
                </button>


                <button
                  type="button"
                  onClick={() =>
                    handlePreset("Last 30 Days")
                  }
                  className={
                    selectedPeriod ===
                    "Last 30 Days"
                      ? "active"
                      : ""
                  }
                >
                  Last 30 Days
                </button>


                <button
                  type="button"
                  onClick={() =>
                    handlePreset("Custom Range")
                  }
                  className={
                    selectedPeriod ===
                    "Custom Range"
                      ? "active"
                      : ""
                  }
                >
                  Custom Range
                </button>

              </div>


              {/* CUSTOM DATES */}

              <div className="custom-date-fields">

                <div className="date-field">

                  <label>
                    Start Date
                  </label>

                  <input
                    type="date"
                    value={startDate}
                    onChange={(event) =>
                      setStartDate(
                        event.target.value
                      )
                    }
                  />

                </div>


                <div className="date-field">

                  <label>
                    End Date
                  </label>

                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={(event) =>
                      setEndDate(
                        event.target.value
                      )
                    }
                  />

                </div>

              </div>


              {/* SELECTED RANGE */}

              {startDate && endDate && (

                <div className="selected-date-range">

                  <span>
                    Selected:
                  </span>

                  <strong>
                    {formatDisplayDate(
                      startDate
                    )}
                    {" "}
                    →
                    {" "}
                    {formatDisplayDate(
                      endDate
                    )}
                  </strong>

                </div>

              )}


              {/* ACTIONS */}

              <div className="date-picker-actions">

                <button
                  type="button"
                  className="cancel-date"
                  onClick={() =>
                    setShowDatePicker(false)
                  }
                >
                  Cancel
                </button>


                <button
                  type="button"
                  className="apply-date"
                  onClick={
                    handleApplyDateRange
                  }
                  disabled={
                    !startDate ||
                    !endDate
                  }
                >
                  Apply
                </button>

              </div>

            </div>

          )}

        </div>

      </div>


      {/* ========================================
          MARKETING STATS
      ======================================== */}

      <div className="marketing-stats">

        <div className="marketing-card">

          <span>
            Total Spend
          </span>

          <h2>
            ₹4.82L
          </h2>

          <small className="green">
            ↑ 12.4%
          </small>

        </div>


        <div className="marketing-card">

          <span>
            Total Leads
          </span>

          <h2>
            18,642
          </h2>

          <small className="green">
            ↑ 18.7%
          </small>

        </div>


        <div className="marketing-card">

          <span>
            Conversions
          </span>

          <h2>
            4,284
          </h2>

          <small className="green">
            ↑ 9.8%
          </small>

        </div>


        <div className="marketing-card">

          <span>
            ROAS
          </span>

          <h2>
            4.82x
          </h2>

          <small className="green">
            ↑ 15.2%
          </small>

        </div>

      </div>


      {/* ========================================
          MARKETING GRID
      ======================================== */}

      <div className="marketing-grid">


        {/* ========================================
            CAMPAIGN PERFORMANCE
        ======================================== */}

        <div className="marketing-panel">

          <h2>
            Campaign Performance
          </h2>

          <p>
            Performance by marketing channel
          </p>


          <div className="campaign">

            <span>
              Google Ads
            </span>

            <div className="progress">

              <div
                style={{
                  width: "86%",
                }}
              />

            </div>

            <strong>
              86%
            </strong>

          </div>


          <div className="campaign">

            <span>
              Meta Ads
            </span>

            <div className="progress">

              <div
                style={{
                  width: "72%",
                }}
              />

            </div>

            <strong>
              72%
            </strong>

          </div>


          <div className="campaign">

            <span>
              Organic
            </span>

            <div className="progress">

              <div
                style={{
                  width: "64%",
                }}
              />

            </div>

            <strong>
              64%
            </strong>

          </div>


          <div className="campaign">

            <span>
              Email
            </span>

            <div className="progress">

              <div
                style={{
                  width: "48%",
                }}
              />

            </div>

            <strong>
              48%
            </strong>

          </div>

        </div>


        {/* ========================================
            CHANNEL DISTRIBUTION
        ======================================== */}

        <div className="marketing-panel">

          <h2>
            Channel Distribution
          </h2>

          <p>
            Lead acquisition sources
          </p>


          <div className="channel-circle">
            68%
          </div>


          <div className="channel-list">

            <span>
              Paid Search — 38%
            </span>

            <span>
              Organic — 28%
            </span>

            <span>
              Social — 20%
            </span>

            <span>
              Email — 14%
            </span>

          </div>

        </div>

      </div>


      {/* ========================================
          PAGE CSS
      ======================================== */}

      <style>{`

        .marketing-page {
          padding: 30px;
          min-height: 100vh;
          background: #f8fafc;
        }


        /* ========================================
           HEADER
        ======================================== */

        .marketing-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
          position: relative;
        }


        .marketing-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
        }


        .marketing-header p {
          margin-top: 7px;
          color: #64748b;
          font-size: 13px;
        }


        /* ========================================
           DATE BUTTON
        ======================================== */

        .marketing-date-wrapper {
          position: relative;
        }


        .marketing-date-button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 15px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          background: white;
          color: #475569;
          cursor: pointer;
          font-size: 13px;
          transition: all 0.2s ease;
        }


        .marketing-date-button:hover {
          border-color: #6366f1;
          color: #4f46e5;
        }


        .calendar-icon {
          font-size: 15px;
        }


        .date-arrow {
          margin-left: 3px;
          font-size: 11px;
        }


        /* ========================================
           DATE PICKER
        ======================================== */

        .marketing-date-picker {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 350px;
          padding: 20px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-shadow:
            0 15px 35px rgba(15, 23, 42, 0.12);
          z-index: 1000;
        }


        .date-picker-title {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-bottom: 15px;
        }


        .date-picker-title strong {
          color: #0f172a;
          font-size: 15px;
        }


        .date-picker-title span {
          color: #94a3b8;
          font-size: 11px;
        }


        /* ========================================
           PRESETS
        ======================================== */

        .date-presets {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-bottom: 18px;
        }


        .date-presets button {
          padding: 9px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: #f8fafc;
          color: #475569;
          cursor: pointer;
          font-size: 11px;
          transition: all 0.2s ease;
        }


        .date-presets button:hover {
          border-color: #6366f1;
          color: #4f46e5;
          background: #eef2ff;
        }


        .date-presets button.active {
          border-color: #6366f1;
          background: #eef2ff;
          color: #4f46e5;
          font-weight: 600;
        }


        /* ========================================
           DATE INPUTS
        ======================================== */

        .custom-date-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }


        .date-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }


        .date-field label {
          color: #64748b;
          font-size: 11px;
          font-weight: 600;
        }


        .date-field input {
          width: 100%;
          box-sizing: border-box;
          padding: 9px 8px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: white;
          color: #334155;
          font-size: 11px;
          outline: none;
        }


        .date-field input:focus {
          border-color: #6366f1;
          box-shadow:
            0 0 0 2px rgba(99, 102, 241, 0.1);
        }


        /* ========================================
           SELECTED RANGE
        ======================================== */

        .selected-date-range {
          display: flex;
          flex-direction: column;
          gap: 5px;
          margin-top: 15px;
          padding: 10px;
          border-radius: 7px;
          background: #f8fafc;
          font-size: 10px;
        }


        .selected-date-range span {
          color: #94a3b8;
        }


        .selected-date-range strong {
          color: #475569;
          font-size: 11px;
        }


        /* ========================================
           DATE ACTIONS
        ======================================== */

        .date-picker-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 18px;
          padding-top: 15px;
          border-top: 1px solid #f1f5f9;
        }


        .cancel-date,
        .apply-date {
          padding: 8px 14px;
          border-radius: 7px;
          font-size: 11px;
          cursor: pointer;
        }


        .cancel-date {
          border: 1px solid #e2e8f0;
          background: white;
          color: #64748b;
        }


        .apply-date {
          border: none;
          background: #6366f1;
          color: white;
          font-weight: 600;
        }


        .apply-date:hover {
          background: #4f46e5;
        }


        .apply-date:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }


        /* ========================================
           MARKETING STATS
        ======================================== */

        .marketing-stats {
          display: grid;
          grid-template-columns:
            repeat(4, 1fr);
          gap: 18px;
        }


        .marketing-card {
          padding: 20px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }


        .marketing-card span {
          color: #64748b;
          font-size: 12px;
        }


        .marketing-card h2 {
          margin: 12px 0 7px;
          color: #0f172a;
          font-size: 25px;
        }


        .green {
          color: #059669;
          font-size: 11px;
        }


        /* ========================================
           MARKETING GRID
        ======================================== */

        .marketing-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 20px;
          margin-top: 20px;
        }


        .marketing-panel {
          padding: 24px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }


        .marketing-panel h2 {
          margin: 0;
          color: #0f172a;
          font-size: 16px;
        }


        .marketing-panel > p {
          color: #94a3b8;
          font-size: 11px;
        }


        /* ========================================
           CAMPAIGNS
        ======================================== */

        .campaign {
          display: grid;
          grid-template-columns:
            100px 1fr 40px;
          gap: 12px;
          align-items: center;
          margin-top: 25px;
          color: #475569;
          font-size: 11px;
        }


        .campaign strong {
          color: #0f172a;
        }


        .progress {
          height: 8px;
          background: #f1f5f9;
          border-radius: 10px;
          overflow: hidden;
        }


        .progress div {
          height: 100%;
          background: #6366f1;
          border-radius: 10px;
        }


        /* ========================================
           CHANNEL
        ======================================== */

        .channel-circle {
          width: 150px;
          height: 150px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 30px auto;
          border-radius: 50%;
          background:
            conic-gradient(
              #6366f1 0 68%,
              #e2e8f0 68% 100%
            );
          color: white;
          font-size: 25px;
          font-weight: 800;
          box-shadow:
            inset 0 0 0 25px white;
        }


        .channel-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          color: #64748b;
          font-size: 11px;
        }


        /* ========================================
           RESPONSIVE
        ======================================== */

        @media (max-width: 900px) {

          .marketing-stats {
            grid-template-columns:
              repeat(2, 1fr);
          }


          .marketing-grid {
            grid-template-columns: 1fr;
          }

        }


        @media (max-width: 600px) {

          .marketing-page {
            padding: 18px;
          }


          .marketing-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }


          .marketing-date-picker {
            left: 0;
            right: auto;
            width: 300px;
          }


          .marketing-stats {
            grid-template-columns: 1fr;
          }


          .custom-date-fields {
            grid-template-columns: 1fr;
          }

        }

      `}</style>

    </div>
  );
}
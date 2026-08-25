import { useState } from "react";

export default function Settings() {
  const [notifications, setNotifications] =
    useState(true);

  const [emailReports, setEmailReports] =
    useState(true);

  return (
    <div className="settings-page">

      <div className="settings-header">

        <div>
          <h1>Settings</h1>

          <p>
            Manage your MarketIQ account and
            application preferences.
          </p>
        </div>

      </div>


      <div className="settings-layout">

        {/* Account */}

        <div className="settings-card">

          <h2>
            Account Information
          </h2>

          <p className="settings-description">
            Update your account details.
          </p>


          <div className="settings-form">

            <label>
              Full Name

              <input
                type="text"
                defaultValue="Admin User"
              />
            </label>


            <label>
              Email Address

              <input
                type="email"
                defaultValue="admin@marketiq.com"
              />
            </label>


            <label>
              Company

              <input
                type="text"
                defaultValue="MarketIQ"
              />
            </label>


            <button className="save-settings">
              Save Changes
            </button>

          </div>

        </div>


        {/* Preferences */}

        <div className="settings-card">

          <h2>
            Preferences
          </h2>

          <p className="settings-description">
            Control your MarketIQ notifications.
          </p>


          <div className="setting-option">

            <div>
              <strong>
                Email Notifications
              </strong>

              <span>
                Receive important platform updates.
              </span>
            </div>

            <button
              className={
                notifications
                  ? "toggle on"
                  : "toggle"
              }
              onClick={() =>
                setNotifications(!notifications)
              }
            >
              <span />
            </button>

          </div>


          <div className="setting-option">

            <div>
              <strong>
                Weekly Reports
              </strong>

              <span>
                Receive your weekly marketing summary.
              </span>
            </div>

            <button
              className={
                emailReports
                  ? "toggle on"
                  : "toggle"
              }
              onClick={() =>
                setEmailReports(!emailReports)
              }
            >
              <span />
            </button>

          </div>

        </div>


        {/* Security */}

        <div className="settings-card">

          <h2>
            Security
          </h2>

          <p className="settings-description">
            Manage your password and security.
          </p>

          <button className="security-button">
            Change Password
          </button>

        </div>

      </div>


      <style>{`

        .settings-page {
          padding: 30px;
          min-height: 100vh;
          background: #f8fafc;
        }

        .settings-header {
          margin-bottom: 25px;
        }

        .settings-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
        }

        .settings-header p {
          margin-top: 7px;
          color: #64748b;
          font-size: 13px;
        }

        .settings-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .settings-card {
          padding: 24px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .settings-card h2 {
          margin: 0;
          color: #0f172a;
          font-size: 16px;
        }

        .settings-description {
          margin: 6px 0 20px;
          color: #94a3b8;
          font-size: 11px;
        }

        .settings-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .settings-form label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: #475569;
          font-size: 11px;
          font-weight: 600;
        }

        .settings-form input {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          outline: none;
          color: #334155;
        }

        .settings-form input:focus {
          border-color: #6366f1;
        }

        .save-settings {
          margin-top: 5px;
          padding: 10px;
          border: none;
          border-radius: 7px;
          background: #4f46e5;
          color: white;
          cursor: pointer;
        }

        .setting-option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 16px 0;
          border-bottom: 1px solid #f1f5f9;
        }

        .setting-option div {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .setting-option strong {
          color: #334155;
          font-size: 12px;
        }

        .setting-option span {
          color: #94a3b8;
          font-size: 10px;
        }

        .toggle {
          width: 40px;
          height: 22px;
          padding: 3px;
          border: none;
          border-radius: 20px;
          background: #cbd5e1;
          cursor: pointer;
          transition: .2s;
        }

        .toggle span {
          display: block;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          transition: .2s;
        }

        .toggle.on {
          background: #4f46e5;
        }

        .toggle.on span {
          transform: translateX(18px);
        }

        .security-button {
          padding: 10px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: white;
          color: #4f46e5;
          cursor: pointer;
        }

        @media (max-width: 800px) {
          .settings-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .settings-page {
            padding: 18px;
          }
        }

      `}</style>

    </div>
  );
}
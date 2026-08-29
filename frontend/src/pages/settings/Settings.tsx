import { useEffect, useState } from "react";

import {
  connectGoogleAnalytics,
  disconnectGoogleAnalytics,
  getGA4Properties,
  getGoogleAnalyticsStatus,
  selectGA4Property,
  type GA4Property,
  type GA4StatusResponse,
} from "../../services/googleAnalyticsService";

export default function Settings() {
  /* =========================================================
     GENERAL SETTINGS
  ========================================================= */

  const [notifications, setNotifications] = useState(true);
  const [emailReports, setEmailReports] = useState(true);

  /* =========================================================
     GOOGLE ANALYTICS STATE
  ========================================================= */

  const [gaStatus, setGaStatus] =
    useState<GA4StatusResponse | null>(null);

  const [properties, setProperties] =
    useState<GA4Property[]>([]);

  const [selectedPropertyId, setSelectedPropertyId] =
    useState("");

  const [gaLoading, setGaLoading] = useState(true);
  const [gaConnecting, setGaConnecting] = useState(false);
  const [propertyLoading, setPropertyLoading] =
    useState(false);

  const [gaError, setGaError] =
    useState<string | null>(null);

  const [gaSuccess, setGaSuccess] =
    useState<string | null>(null);

  /* =========================================================
     CHECK GOOGLE ANALYTICS STATUS
  ========================================================= */

  const checkGoogleAnalytics = async () => {
    try {
      setGaLoading(true);
      setGaError(null);

      const result =
        await getGoogleAnalyticsStatus();

      setGaStatus(result);

      if (result.property?.id) {
        setSelectedPropertyId(
          String(result.property.id)
        );
      }
    } catch (error) {
      console.error(
        "GA4 status error:",
        error
      );

      setGaError(
        error instanceof Error
          ? error.message
          : "Unable to check Google Analytics status."
      );
    } finally {
      setGaLoading(false);
    }
  };

  /* =========================================================
     LOAD GA4 PROPERTIES
  ========================================================= */

  const loadProperties = async () => {
    try {
      setPropertyLoading(true);
      setGaError(null);
      setGaSuccess(null);

      const result =
        await getGA4Properties();

      setProperties(result);

      /*
       * If the backend already has a selected property,
       * keep that property selected.
       *
       * Otherwise select the first available property.
       */

      if (
        !selectedPropertyId &&
        result.length > 0
      ) {
        setSelectedPropertyId(
          String(result[0].id)
        );
      }
    } catch (error) {
      console.error(
        "GA4 property error:",
        error
      );

      setGaError(
        error instanceof Error
          ? error.message
          : "Unable to load Google Analytics properties."
      );
    } finally {
      setPropertyLoading(false);
    }
  };

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    checkGoogleAnalytics();
  }, []);

  /* =========================================================
     GOOGLE OAUTH CALLBACK
  ========================================================= */

  useEffect(() => {
    const params =
      new URLSearchParams(
        window.location.search
      );

    const googleAnalytics =
      params.get("googleAnalytics");

    /*
     * Google OAuth successful
     */

    if (
      googleAnalytics === "connected"
    ) {
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );

      setGaSuccess(
        "Google Analytics connected successfully."
      );

      checkGoogleAnalytics();
      loadProperties();
    }

    /*
     * Google OAuth failed
     */

    if (
      googleAnalytics === "error"
    ) {
      setGaError(
        "Google Analytics connection failed. Please try again."
      );

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );
    }
  }, []);

  /* =========================================================
     CONNECT GOOGLE ANALYTICS
  ========================================================= */

  const handleConnectGoogleAnalytics =
    () => {
      try {
        setGaConnecting(true);
        setGaError(null);
        setGaSuccess(null);

        /*
         * This function redirects the user
         * to Google's OAuth consent screen.
         *
         * No await is required because the browser
         * leaves the current page.
         */

        connectGoogleAnalytics();
      } catch (error) {
        console.error(
          "GA4 connect error:",
          error
        );

        setGaError(
          error instanceof Error
            ? error.message
            : "Unable to connect Google Analytics."
        );

        setGaConnecting(false);
      }
    };

  /* =========================================================
     SELECT GA4 PROPERTY
  ========================================================= */

  const handleSelectProperty =
    async () => {
      if (!selectedPropertyId) {
        setGaError(
          "Please select a Google Analytics property."
        );

        return;
      }

      try {
        setPropertyLoading(true);
        setGaError(null);
        setGaSuccess(null);

        const success =
          await selectGA4Property(
            selectedPropertyId
          );

        if (!success) {
          throw new Error(
            "Failed to select Google Analytics property."
          );
        }

        /*
         * Refresh the status so the selected
         * property is displayed immediately.
         */

        await checkGoogleAnalytics();

        setGaSuccess(
          "Google Analytics property selected successfully."
        );
      } catch (error) {
        console.error(
          "Property selection error:",
          error
        );

        setGaError(
          error instanceof Error
            ? error.message
            : "Unable to select Google Analytics property."
        );
      } finally {
        setPropertyLoading(false);
      }
    };

  /* =========================================================
     DISCONNECT GOOGLE ANALYTICS
  ========================================================= */

  const handleDisconnect =
    async () => {
      const confirmed =
        window.confirm(
          "Are you sure you want to disconnect Google Analytics?"
        );

      if (!confirmed) {
        return;
      }

      try {
        setGaLoading(true);
        setGaError(null);
        setGaSuccess(null);

        const success =
          await disconnectGoogleAnalytics();

        if (!success) {
          throw new Error(
            "Failed to disconnect Google Analytics."
          );
        }

        /*
         * FIX:
         * GA4StatusResponse requires the property field.
         */

        setGaStatus({
          success: true,
          connected: false,
          property: null,
        });

        setProperties([]);
        setSelectedPropertyId("");

        setGaSuccess(
          "Google Analytics disconnected successfully."
        );
      } catch (error) {
        console.error(
          "GA4 disconnect error:",
          error
        );

        setGaError(
          error instanceof Error
            ? error.message
            : "Unable to disconnect Google Analytics."
        );
      } finally {
        setGaLoading(false);
      }
    };

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="settings-page">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="settings-header">
        <div>
          <h1>Settings</h1>

          <p>
            Manage your MarketIQ account,
            Google Analytics connection,
            and application preferences.
          </p>
        </div>
      </div>

      <div className="settings-layout">

        {/* ===================================================
            ACCOUNT INFORMATION
        =================================================== */}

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

            <button
              type="button"
              className="save-settings"
            >
              Save Changes
            </button>

          </div>
        </div>

        {/* ===================================================
            GOOGLE ANALYTICS
        =================================================== */}

        <div className="settings-card">

          <div className="ga-header">

            <div>
              <h2>
                Google Analytics
              </h2>

              <p className="settings-description">
                Connect your Google account
                and select a GA4 property
                you have access to.
              </p>
            </div>

            <div className="ga4-badge">
              GA4
            </div>

          </div>

          {/* ===============================================
              SUCCESS MESSAGE
          =============================================== */}

          {gaSuccess && (
            <div className="ga-success">
              <span>✓</span>
              <span>{gaSuccess}</span>
            </div>
          )}

          {/* ===============================================
              ERROR MESSAGE
          =============================================== */}

          {gaError && (
            <div className="ga-error">
              <span>!</span>
              <span>{gaError}</span>
            </div>
          )}

          {/* ===============================================
              LOADING
          =============================================== */}

          {gaLoading ? (

            <div className="ga-status loading">

              <div className="loading-spinner" />

              <div>
                <strong>
                  Checking Google Analytics
                </strong>

                <span>
                  Please wait...
                </span>
              </div>

            </div>

          ) : gaStatus?.connected ? (

            /* =============================================
               CONNECTED
            ============================================= */

            <div className="ga-connected-wrapper">

              <div className="ga-status connected">

                <div className="ga-status-icon">
                  ✓
                </div>

                <div className="ga-status-content">

                  <strong>
                    Google Analytics Connected
                  </strong>

                  {gaStatus.property ? (
                    <>
                      <span>
                        Property:{" "}
                        <b>
                          {gaStatus.property.name}
                        </b>
                      </span>

                      <small>
                        Property ID:{" "}
                        {gaStatus.property.id}
                      </small>
                    </>
                  ) : (
                    <span>
                      Google account connected,
                      but no GA4 property has
                      been selected yet.
                    </span>
                  )}

                </div>

              </div>

              {/* =========================================
                  PROPERTY SELECTOR
              ========================================= */}

              <div className="property-section">

                <div className="property-heading">

                  <div>
                    <strong>
                      Select GA4 Property
                    </strong>

                    <span>
                      Choose the website/property
                      whose analytics you want
                      to display.
                    </span>
                  </div>

                  <button
                    type="button"
                    className="small-refresh"
                    onClick={
                      loadProperties
                    }
                    disabled={
                      propertyLoading
                    }
                  >
                    {propertyLoading
                      ? "Loading..."
                      : "Refresh"}
                  </button>

                </div>

                {propertyLoading ? (

                  <div className="property-loading">
                    <div className="small-spinner" />
                    Loading your GA4 properties...
                  </div>

                ) : properties.length === 0 ? (

                  <div className="property-empty">

                    <div className="empty-icon">
                      !
                    </div>

                    <div>
                      <strong>
                        No GA4 properties found
                      </strong>

                      <p>
                        Make sure the Google
                        account you connected
                        has access to at least
                        one GA4 property.
                      </p>
                    </div>

                  </div>

                ) : (

                  <>

                    <label className="property-label">
                      Google Analytics Property

                      <select
                        className="property-select"
                        value={
                          selectedPropertyId
                        }
                        onChange={(event) =>
                          setSelectedPropertyId(
                            event.target.value
                          )
                        }
                      >
                        <option value="">
                          Select a property
                        </option>

                        {properties.map(
                          (property) => (
                            <option
                              key={
                                property.id
                              }
                              value={
                                property.id
                              }
                            >
                              {property.name} (
                              {property.id})
                            </option>
                          )
                        )}
                      </select>
                    </label>

                    <button
                      type="button"
                      className="select-property-button"
                      disabled={
                        propertyLoading ||
                        !selectedPropertyId
                      }
                      onClick={
                        handleSelectProperty
                      }
                    >
                      {propertyLoading
                        ? "Saving Property..."
                        : "Use This Property"}
                    </button>

                  </>

                )}

              </div>

              {/* =========================================
                  DISCONNECT
              ========================================= */}

              <button
                type="button"
                className="disconnect-google-button"
                onClick={
                  handleDisconnect
                }
                disabled={gaLoading}
              >
                Disconnect Google Analytics
              </button>

            </div>

          ) : (

            /* =============================================
               NOT CONNECTED
            ============================================= */

            <div className="ga-disconnected-wrapper">

              <div className="ga-status disconnected">

                <div className="ga-status-icon">
                  !
                </div>

                <div className="ga-status-content">

                  <strong>
                    Google Analytics Not Connected
                  </strong>

                  <span>
                    Connect your Google account
                    to access your GA4 properties
                    and website analytics.
                  </span>

                </div>

              </div>

              <button
                type="button"
                className="connect-google-button"
                disabled={
                  gaConnecting
                }
                onClick={
                  handleConnectGoogleAnalytics
                }
              >
                <span className="google-icon">
                  G
                </span>

                {gaConnecting
                  ? "Connecting..."
                  : "Connect Google Analytics"}
              </button>

            </div>

          )}

        </div>

        {/* ===================================================
            PREFERENCES
        =================================================== */}

        <div className="settings-card">

          <h2>
            Preferences
          </h2>

          <p className="settings-description">
            Control your MarketIQ
            notifications.
          </p>

          {/* EMAIL NOTIFICATIONS */}

          <div className="setting-option">

            <div>
              <strong>
                Email Notifications
              </strong>

              <span>
                Receive important platform
                updates.
              </span>
            </div>

            <button
              type="button"
              aria-label="Toggle email notifications"
              className={
                notifications
                  ? "toggle on"
                  : "toggle"
              }
              onClick={() =>
                setNotifications(
                  !notifications
                )
              }
            >
              <span />
            </button>

          </div>

          {/* WEEKLY REPORTS */}

          <div className="setting-option">

            <div>
              <strong>
                Weekly Reports
              </strong>

              <span>
                Receive your weekly
                marketing summary.
              </span>
            </div>

            <button
              type="button"
              aria-label="Toggle weekly reports"
              className={
                emailReports
                  ? "toggle on"
                  : "toggle"
              }
              onClick={() =>
                setEmailReports(
                  !emailReports
                )
              }
            >
              <span />
            </button>

          </div>

        </div>

        {/* ===================================================
            SECURITY
        =================================================== */}

        <div className="settings-card">

          <h2>
            Security
          </h2>

          <p className="settings-description">
            Manage your password and
            account security.
          </p>

          <button
            type="button"
            className="security-button"
          >
            Change Password
          </button>

        </div>

      </div>

      {/* =====================================================
          PAGE STYLES
      ===================================================== */}

      <style>{`

        /* =====================================================
           PAGE
        ===================================================== */

        .settings-page {
          padding: 30px;
          min-height: 100vh;
          background: #f8fafc;
          box-sizing: border-box;
        }

        .settings-header {
          margin-bottom: 25px;
        }

        .settings-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 26px;
          font-weight: 700;
        }

        .settings-header p {
          margin: 7px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        /* =====================================================
           GRID
        ===================================================== */

        .settings-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          align-items: start;
        }

        /* =====================================================
           CARD
        ===================================================== */

        .settings-card {
          padding: 24px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          box-sizing: border-box;
        }

        .settings-card h2 {
          margin: 0;
          color: #0f172a;
          font-size: 16px;
          font-weight: 700;
        }

        .settings-description {
          margin: 6px 0 20px;
          color: #94a3b8;
          font-size: 11px;
          line-height: 1.5;
        }

        /* =====================================================
           ACCOUNT FORM
        ===================================================== */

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
          font-size: 12px;
          background: white;
        }

        .settings-form input:focus {
          border-color: #6366f1;
          box-shadow:
            0 0 0 3px
            rgba(99, 102, 241, 0.08);
        }

        .save-settings {
          padding: 10px;
          border: none;
          border-radius: 7px;
          background: #4f46e5;
          color: white;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .save-settings:hover {
          background: #4338ca;
        }

        /* =====================================================
           GOOGLE ANALYTICS HEADER
        ===================================================== */

        .ga-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
        }

        .ga-header .settings-description {
          margin-bottom: 0;
        }

        .ga4-badge {
          padding: 5px 8px;
          border-radius: 5px;
          background: #eef2ff;
          color: #4f46e5;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        /* =====================================================
           GA STATUS
        ===================================================== */

        .ga-status {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border-radius: 9px;
          margin-top: 20px;
        }

        .ga-status.loading {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }

        .ga-status.connected {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
        }

        .ga-status.disconnected {
          background: #fff7ed;
          border: 1px solid #fed7aa;
        }

        .ga-status-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #f97316;
          color: white;
          font-weight: 700;
          font-size: 13px;
          flex-shrink: 0;
        }

        .ga-status.connected
          .ga-status-icon {
          background: #16a34a;
        }

        .ga-status.loading
          .ga-status-icon {
          background: #6366f1;
        }

        .ga-status-content {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .ga-status-content strong {
          color: #334155;
          font-size: 12px;
        }

        .ga-status-content span {
          color: #64748b;
          font-size: 10px;
          line-height: 1.5;
        }

        .ga-status-content small {
          color: #94a3b8;
          font-size: 9px;
        }

        /* =====================================================
           LOADING SPINNER
        ===================================================== */

        .loading-spinner,
        .small-spinner {
          border: 2px solid #e2e8f0;
          border-top-color: #4f46e5;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          flex-shrink: 0;
        }

        .loading-spinner {
          width: 22px;
          height: 22px;
        }

        .small-spinner {
          width: 15px;
          height: 15px;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* =====================================================
           SUCCESS
        ===================================================== */

        .ga-success {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 18px;
          padding: 10px 12px;
          border: 1px solid #bbf7d0;
          border-radius: 7px;
          background: #f0fdf4;
          color: #15803d;
          font-size: 11px;
        }

        .ga-success span:first-child {
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #16a34a;
          color: white;
          font-size: 10px;
          font-weight: 700;
        }

        /* =====================================================
           ERROR
        ===================================================== */

        .ga-error {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 18px;
          padding: 10px 12px;
          border: 1px solid #fecaca;
          border-radius: 7px;
          background: #fef2f2;
          color: #b91c1c;
          font-size: 11px;
          line-height: 1.5;
        }

        .ga-error span:first-child {
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #dc2626;
          color: white;
          font-size: 10px;
          font-weight: 700;
          flex-shrink: 0;
        }

        /* =====================================================
           CONNECT BUTTON
        ===================================================== */

        .connect-google-button {
          width: 100%;
          margin-top: 14px;
          padding: 11px 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: none;
          border-radius: 7px;
          background: #4f46e5;
          color: white;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }

        .connect-google-button:hover {
          background: #4338ca;
        }

        .connect-google-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .google-icon {
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: white;
          color: #4285f4;
          font-size: 11px;
          font-weight: 800;
        }

        /* =====================================================
           PROPERTY SECTION
        ===================================================== */

        .property-section {
          margin-top: 18px;
          padding-top: 18px;
          border-top: 1px solid #e2e8f0;
        }

        .property-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 12px;
        }

        .property-heading > div {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .property-heading strong {
          color: #334155;
          font-size: 12px;
        }

        .property-heading span {
          color: #94a3b8;
          font-size: 10px;
          line-height: 1.4;
        }

        .small-refresh {
          border: none;
          background: transparent;
          color: #4f46e5;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .small-refresh:hover {
          color: #3730a3;
        }

        .small-refresh:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* =====================================================
           PROPERTY LABEL
        ===================================================== */

        .property-label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: #475569;
          font-size: 10px;
          font-weight: 600;
        }

        .property-select {
          width: 100%;
          box-sizing: border-box;
          padding: 10px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          outline: none;
          background: white;
          color: #334155;
          font-size: 11px;
          cursor: pointer;
        }

        .property-select:focus {
          border-color: #6366f1;
          box-shadow:
            0 0 0 3px
            rgba(99, 102, 241, 0.08);
        }

        /* =====================================================
           SELECT PROPERTY BUTTON
        ===================================================== */

        .select-property-button {
          width: 100%;
          margin-top: 10px;
          padding: 10px;
          border: none;
          border-radius: 7px;
          background: #16a34a;
          color: white;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
        }

        .select-property-button:hover {
          background: #15803d;
        }

        .select-property-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* =====================================================
           PROPERTY LOADING
        ===================================================== */

        .property-loading {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 0;
          color: #64748b;
          font-size: 11px;
        }

        /* =====================================================
           PROPERTY EMPTY
        ===================================================== */

        .property-empty {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: #f8fafc;
        }

        .empty-icon {
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #f97316;
          color: white;
          font-size: 11px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .property-empty strong {
          display: block;
          color: #334155;
          font-size: 11px;
        }

        .property-empty p {
          margin: 4px 0 0;
          color: #94a3b8;
          font-size: 10px;
          line-height: 1.5;
        }

        /* =====================================================
           DISCONNECT
        ===================================================== */

        .disconnect-google-button {
          width: 100%;
          margin-top: 12px;
          padding: 10px;
          border: 1px solid #fecaca;
          border-radius: 7px;
          background: white;
          color: #dc2626;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
        }

        .disconnect-google-button:hover {
          background: #fef2f2;
        }

        .disconnect-google-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* =====================================================
           PREFERENCES
        ===================================================== */

        .setting-option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          padding: 16px 0;
          border-bottom: 1px solid #f1f5f9;
        }

        .setting-option:last-child {
          border-bottom: none;
        }

        .setting-option > div {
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
          line-height: 1.4;
        }

        /* =====================================================
           TOGGLE
        ===================================================== */

        .toggle {
          width: 40px;
          height: 22px;
          padding: 3px;
          border: none;
          border-radius: 20px;
          background: #cbd5e1;
          cursor: pointer;
          flex-shrink: 0;
          transition: 0.2s;
        }

        .toggle span {
          display: block;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          transition: 0.2s;
        }

        .toggle.on {
          background: #4f46e5;
        }

        .toggle.on span {
          transform: translateX(18px);
        }

        /* =====================================================
           SECURITY
        ===================================================== */

        .security-button {
          padding: 10px 14px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: white;
          color: #4f46e5;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
        }

        .security-button:hover {
          background: #f8fafc;
          border-color: #c7d2fe;
        }

        /* =====================================================
           RESPONSIVE
        ===================================================== */

        @media (max-width: 900px) {

          .settings-layout {
            grid-template-columns: 1fr;
          }

        }

        @media (max-width: 600px) {

          .settings-page {
            padding: 18px;
          }

          .settings-header h1 {
            font-size: 22px;
          }

          .settings-card {
            padding: 18px;
          }

          .ga-header {
            flex-direction: column;
          }

          .property-heading {
            flex-direction: column;
          }

        }

      `}</style>
    </div>
  );
}
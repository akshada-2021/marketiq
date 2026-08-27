import {
  useEffect,
  useState,
} from "react";

import {
  getUserWebsites,
  connectPropertyToWebsite,
  disconnectPropertyFromWebsite,
  getGA4Properties,
  type Website,
  type GA4Property,
} from "../../services/googleAnalyticsService";

export default function WebsiteGoogleAnalytics() {
  const [websites, setWebsites] =
    useState<Website[]>([]);

  const [properties, setProperties] =
    useState<GA4Property[]>([]);

  const [selectedWebsiteId, setSelectedWebsiteId] =
    useState<number | "">("");

  const [propertyId, setPropertyId] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [propertiesLoading, setPropertiesLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  /* =========================================================
     LOAD WEBSITES
  ========================================================= */

  const loadWebsites = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await getUserWebsites();

      setWebsites(data);

      if (
        data.length > 0 &&
        selectedWebsiteId === ""
      ) {
        setSelectedWebsiteId(
          data[0].id,
        );

        setPropertyId(
          data[0]
            .googleAnalyticsPropertyId ||
            "",
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load websites",
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     LOAD GA4 PROPERTIES
  ========================================================= */

  const loadProperties = async () => {
    try {
      setPropertiesLoading(true);
      setError("");

      const data =
        await getGA4Properties();

      setProperties(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load GA4 properties",
      );
    } finally {
      setPropertiesLoading(false);
    }
  };

  /* =========================================================
     INITIAL LOAD
  ========================================================= */

  useEffect(() => {
    loadWebsites();
    loadProperties();
  }, []);

  /* =========================================================
     SELECTED WEBSITE
  ========================================================= */

  const selectedWebsite =
    websites.find(
      (website) =>
        website.id ===
        selectedWebsiteId,
    );

  /* =========================================================
     WEBSITE CHANGE
  ========================================================= */

  const handleWebsiteChange = (
    websiteId: number,
  ) => {
    setSelectedWebsiteId(
      websiteId,
    );

    const website =
      websites.find(
        (item) =>
          item.id === websiteId,
      );

    setPropertyId(
      website
        ?.googleAnalyticsPropertyId ||
        "",
    );

    setMessage("");
    setError("");
  };

  /* =========================================================
     CONNECT
  ========================================================= */

  const handleConnect = async () => {
    setError("");
    setMessage("");

    if (
      selectedWebsiteId === ""
    ) {
      setError(
        "Please select a website.",
      );
      return;
    }

    if (!propertyId.trim()) {
      setError(
        "Please select a GA4 property.",
      );
      return;
    }

    if (!/^\d+$/.test(propertyId.trim())) {
      setError(
        "GA4 property ID must contain only numbers.",
      );
      return;
    }

    try {
      setSaving(true);

      await connectPropertyToWebsite(
        selectedWebsiteId,
        propertyId.trim(),
      );

      setMessage(
        "Google Analytics connected to this website successfully.",
      );

      await loadWebsites();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to connect Google Analytics",
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     DISCONNECT
  ========================================================= */

  const handleDisconnect = async () => {
    if (
      selectedWebsiteId === ""
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        "Disconnect Google Analytics from this website?",
      );

    if (!confirmed) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await disconnectPropertyFromWebsite(
        selectedWebsiteId,
      );

      setPropertyId("");

      setMessage(
        "Google Analytics disconnected from this website.",
      );

      await loadWebsites();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to disconnect Google Analytics",
      );
    } finally {
      setSaving(false);
    }
  };

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return (
      <div className="ga-website-card">
        <div className="ga-loading">
          Loading your websites...
        </div>

        <style>{`
          .ga-website-card {
            width: 100%;
            padding: 24px;
            box-sizing: border-box;
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
          }

          .ga-loading {
            color: #64748b;
            font-size: 13px;
          }
        `}</style>
      </div>
    );
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="ga-website-card">

      <div className="ga-website-header">
        <div>
          <h2>
            Website Google Analytics
          </h2>

          <p>
            Connect a GA4 property to
            a specific website.
          </p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={() => {
            loadWebsites();
            loadProperties();
          }}
          disabled={
            saving ||
            propertiesLoading
          }
        >
          Refresh
        </button>
      </div>

      {websites.length === 0 ? (
        <div className="ga-empty">
          <strong>
            No websites found
          </strong>

          <span>
            Analyze a website first
            using Website Analyzer.
          </span>
        </div>
      ) : (
        <>
          {/* WEBSITE */}

          <label>
            Website
          </label>

          <select
            value={
              selectedWebsiteId
            }
            onChange={(event) =>
              handleWebsiteChange(
                Number(
                  event.target.value,
                ),
              )
            }
            disabled={saving}
          >
            {websites.map(
              (website) => (
                <option
                  key={website.id}
                  value={website.id}
                >
                  {website.domain}
                </option>
              ),
            )}
          </select>

          {/* WEBSITE INFO */}

          {selectedWebsite && (
            <div className="ga-selected-website">

              <strong>
                {selectedWebsite.domain}
              </strong>

              <span>
                {selectedWebsite.url}
              </span>

            </div>
          )}

          {/* PROPERTY */}

          <label>
            GA4 Property
          </label>

          {propertiesLoading ? (
            <div className="property-loading">
              Loading your GA4 properties...
            </div>
          ) : properties.length > 0 ? (
            <select
              value={propertyId}
              onChange={(event) =>
                setPropertyId(
                  event.target.value,
                )
              }
              disabled={saving}
            >
              <option value="">
                Select GA4 property
              </option>

              {properties.map(
                (property) => (
                  <option
                    key={property.id}
                    value={property.id}
                  >
                    {property.name} (
                    {property.id})
                  </option>
                ),
              )}
            </select>
          ) : (
            <>
              <input
                type="text"
                value={propertyId}
                onChange={(event) =>
                  setPropertyId(
                    event.target.value,
                  )
                }
                placeholder="Example: 551454443"
                disabled={saving}
              />

              <div className="ga-help">
                No properties were returned.
                You can enter the GA4 Property
                ID manually.
              </div>
            </>
          )}

          <div className="ga-help">
            Select the GA4 property that
            belongs to this website.
          </div>

          {/* ERRORS */}

          {error && (
            <div className="ga-error">
              {error}
            </div>
          )}

          {/* SUCCESS */}

          {message && (
            <div className="ga-success">
              {message}
            </div>
          )}

          {/* ACTIONS */}

          <div className="ga-actions">

            <button
              type="button"
              onClick={
                handleConnect
              }
              disabled={
                saving ||
                !propertyId
              }
            >
              {saving
                ? "Saving..."
                : selectedWebsite
                    ?.googleAnalyticsPropertyId
                  ? "Update Property"
                  : "Connect Google Analytics"}
            </button>

            {selectedWebsite
              ?.googleAnalyticsPropertyId && (
              <button
                type="button"
                className="disconnect"
                onClick={
                  handleDisconnect
                }
                disabled={saving}
              >
                Disconnect
              </button>
            )}

          </div>

          {/* CONNECTED */}

          {selectedWebsite
            ?.googleAnalyticsPropertyId && (
            <div className="ga-connected">
              <span>
                ✓
              </span>

              <span>
                Connected to GA4 property{" "}
                <strong>
                  {
                    selectedWebsite
                      .googleAnalyticsPropertyId
                  }
                </strong>
              </span>
            </div>
          )}
        </>
      )}

      <style>{`

        .ga-website-card {
          width: 100%;
          padding: 24px;
          box-sizing: border-box;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }

        .ga-website-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 22px;
        }

        .ga-website-header h2 {
          margin: 0;
          color: #0f172a;
          font-size: 20px;
        }

        .ga-website-header p {
          margin: 6px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .refresh-button {
          padding: 9px 13px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: white;
          color: #4f46e5;
          cursor: pointer;
          font-size: 11px;
          font-weight: 600;
        }

        .refresh-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .ga-website-card label {
          display: block;
          margin: 15px 0 7px;
          color: #334155;
          font-size: 12px;
          font-weight: 700;
        }

        .ga-website-card select,
        .ga-website-card input {
          width: 100%;
          height: 44px;
          padding: 0 12px;
          box-sizing: border-box;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          outline: none;
          background: white;
          color: #334155;
          font-size: 13px;
        }

        .ga-website-card select:focus,
        .ga-website-card input:focus {
          border-color: #6366f1;
          box-shadow:
            0 0 0 3px
            rgba(99, 102, 241, 0.08);
        }

        .ga-selected-website {
          display: flex;
          flex-direction: column;
          gap: 3px;
          margin-top: 10px;
          padding: 12px;
          background: #f8fafc;
          border-radius: 8px;
        }

        .ga-selected-website strong {
          color: #0f172a;
          font-size: 13px;
        }

        .ga-selected-website span {
          color: #64748b;
          font-size: 11px;
        }

        .property-loading {
          padding: 12px;
          background: #f8fafc;
          border-radius: 8px;
          color: #64748b;
          font-size: 11px;
        }

        .ga-help {
          margin-top: 8px;
          color: #64748b;
          font-size: 11px;
          line-height: 1.6;
        }

        .ga-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }

        .ga-actions button {
          height: 42px;
          padding: 0 18px;
          border: none;
          border-radius: 8px;
          background: #4f46e5;
          color: white;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .ga-actions button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .ga-actions .disconnect {
          background: #fee2e2;
          color: #dc2626;
        }

        .ga-error {
          margin-top: 15px;
          padding: 11px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 7px;
          color: #dc2626;
          font-size: 12px;
        }

        .ga-success {
          margin-top: 15px;
          padding: 11px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 7px;
          color: #15803d;
          font-size: 12px;
        }

        .ga-connected {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 18px;
          padding: 12px;
          background: #f0fdf4;
          border-radius: 8px;
          color: #15803d;
          font-size: 12px;
        }

        .ga-empty {
          display: flex;
          flex-direction: column;
          gap: 5px;
          padding: 20px;
          background: #f8fafc;
          border-radius: 8px;
        }

        .ga-empty strong {
          color: #0f172a;
        }

        .ga-empty span {
          color: #64748b;
          font-size: 12px;
        }

        @media (max-width: 600px) {
          .ga-website-header {
            flex-direction: column;
          }

          .refresh-button {
            width: 100%;
          }

          .ga-actions {
            flex-direction: column;
          }

          .ga-actions button {
            width: 100%;
          }
        }

      `}</style>
    </div>
  );
}
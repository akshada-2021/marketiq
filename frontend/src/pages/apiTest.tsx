
import { useEffect, useState } from "react";

/* =========================================================
   API CONFIGURATION
========================================================= */

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export default function ApiTest() {
  const [status, setStatus] = useState("Testing...");
  const [details, setDetails] = useState("");

  useEffect(() => {
    async function testBackend() {
      try {
        setStatus("Connecting to backend...");

        const response = await fetch(
          `${API_URL}/api/health`,
          {
            method: "GET",
          }
        );

        setDetails(`HTTP status: ${response.status}`);

        if (!response.ok) {
          throw new Error(
            `Backend returned HTTP ${response.status}`
          );
        }

        const data = await response.json();

        if (data.success) {
          setStatus("Backend Connected ✓");

          setDetails(
            `${data.message}\nServer time: ${data.timestamp}`
          );
        } else {
          setStatus("Backend responded");

          setDetails(
            JSON.stringify(data, null, 2)
          );
        }
      } catch (error) {
        setStatus("Backend Connection Failed");

        if (error instanceof TypeError) {
          setDetails(
            `Browser could not reach the backend at ${API_URL}. Check backend availability and CORS configuration.`
          );
        } else if (error instanceof Error) {
          setDetails(error.message);
        } else {
          setDetails("Unknown error");
        }
      }
    }

    testBackend();
  }, []);

  const connected = status === "Backend Connected ✓";

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "40px",
        background: "#f5f7fb",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "650px",
          margin: "0 auto",
          padding: "30px",
          background: "#ffffff",
          borderRadius: "16px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <h1>MarketIQ API Test</h1>

        <h2
          style={{
            marginTop: "20px",
            color: connected ? "#16a34a" : "#dc2626",
          }}
        >
          {status}
        </h2>

        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            background: "#f3f4f6",
            borderRadius: "8px",
            whiteSpace: "pre-wrap",
          }}
        >
          {details}
        </div>

        <p style={{ marginTop: "20px" }}>
          Frontend:
        </p>

        <code>
          {window.location.origin}
        </code>

        <p style={{ marginTop: "15px" }}>
          Backend:
        </p>

        <code>
          {API_URL}/api/health
        </code>
      </div>
    </div>
  );
}

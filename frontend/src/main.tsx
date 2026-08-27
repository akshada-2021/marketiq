import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";

import "./styles/global.css";

/* =========================================================
   GOOGLE ANALYTICS 4
   ---------------------------------------------------------
   This tracks the MarketIQ application itself.

   It does NOT retrieve analytics from a user's website.
   User website analytics are retrieved through the
   Google Analytics OAuth integration.
========================================================= */

const measurementId =
  import.meta.env.VITE_GA4_MEASUREMENT_ID;

if (measurementId) {
  /* -------------------------------------------------------
     Load Google Analytics script
  ------------------------------------------------------- */

  const script = document.createElement("script");

  script.async = true;

  script.src =
    `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;

  document.head.appendChild(script);

  /* -------------------------------------------------------
     Initialize Google Analytics
  ------------------------------------------------------- */

  const inlineScript =
    document.createElement("script");

  inlineScript.innerHTML = `
    window.dataLayer = window.dataLayer || [];

    function gtag() {
      window.dataLayer.push(arguments);
    }

    gtag("js", new Date());

    gtag("config", "${measurementId}", {
      send_page_view: true
    });
  `;

  document.head.appendChild(inlineScript);
} else {
  console.warn(
    "Google Analytics Measurement ID is missing."
  );
}

/* =========================================================
   REACT APPLICATION
========================================================= */

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
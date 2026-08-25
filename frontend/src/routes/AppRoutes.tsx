import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Home from "../components/Home";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import DashboardLayout from "../components/layouts/DashboardLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";

import Overview from "../pages/dashboard/Overview";

// These pages can be created now or later
import SEOAnalytics from "../pages/seo/SEOAnalytics";
import Marketing from "../pages/marketing/MarketingIntelligence";
import ContentIntelligence from "../pages/content/ContentIntelligence";
import Recommendations from "../pages/recommendations/Recommendations";
import Reports from "../pages/reports/Reports";
import Settings from "../pages/settings/Settings";

export default function AppRoutes() {
  return (
    <Routes>

      {/* ========================================
          PUBLIC ROUTES
      ======================================== */}

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />


      {/* ========================================
          PROTECTED DASHBOARD
      ======================================== */}

      <Route element={<ProtectedRoute />}>

        <Route
          path="/dashboard"
          element={<DashboardLayout />}
        >

          {/* /dashboard */}
          <Route
            index
            element={<Overview />}
          />

          {/* /dashboard/seo */}
          <Route
            path="seo"
            element={<SEOAnalytics />}
          />

          {/* /dashboard/marketing */}
          <Route
            path="marketing"
            element={<Marketing />}
          />

          {/* /dashboard/content */}
          <Route
            path="content"
            element={<ContentIntelligence />}
          />

          {/* /dashboard/recommendations */}
          <Route
            path="recommendations"
            element={<Recommendations />}
          />

          {/* /dashboard/reports */}
          <Route
            path="reports"
            element={<Reports />}
          />

          {/* /dashboard/settings */}
          <Route
            path="settings"
            element={<Settings />}
          />

        </Route>

      </Route>


      {/* ========================================
          FALLBACK
      ======================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}
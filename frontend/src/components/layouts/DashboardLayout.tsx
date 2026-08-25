import { Outlet } from "react-router-dom";

import Sidebar from "./AppSidebar";
import Header from "./AppHeader";

export default function DashboardLayout() {
  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Header />

        <main className="page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
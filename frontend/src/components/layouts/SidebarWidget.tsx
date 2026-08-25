import { Outlet } from "react-router-dom";

import Sidebar from "./AppSidebar";
import Topbar from "./AppHeader";
import MobileNavigation from "./MobileNavigation";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      <div className="ml-64 min-h-screen">
        <Topbar />

        <main className="p-6">
          <Outlet />
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}
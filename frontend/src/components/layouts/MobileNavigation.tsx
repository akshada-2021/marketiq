import Sidebar from "./AppSidebar";
import Topbar from "./AppHeader";
import MobileNavigation from "./MobileNavigation";

export default function DashboardLayout() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f4f6",
        color: "#111827",
      }}
    >
      <Sidebar />

      <Topbar />

      <main style={{ padding: "40px" }}>
        <h1>DashboardLayout is working</h1>
      </main>

      <MobileNavigation />
    </div>
  );
}
import { NavLink } from "react-router-dom";

const menuItems = [
  {
    name: "Overview",
    path: "/dashboard",
    icon: "⌂",
  },
  {
    name: "SEO Analytics",
    path: "/dashboard/seo",
    icon: "⌕",
  },
  {
    name: "Marketing",
    path: "/dashboard/marketing",
    icon: "◈",
  },
  {
    name: "Content Intelligence",
    path: "/dashboard/content",
    icon: "▤",
  },
  {
    name: "Recommendations",
    path: "/dashboard/recommendations",
    icon: "✦",
  },
  {
    name: "Reports",
    path: "/dashboard/reports",
    icon: "▥",
  },
  {
    name: "Settings",
    path: "/dashboard/settings",
    icon: "⚙",
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">

      {/* ========================================
          LOGO
      ======================================== */}

      <div className="sidebar-logo">

        <div className="logo-icon">
          M
        </div>

        <div className="sidebar-brand">

          <h2>
            MarketIQ
          </h2>

          <span>
            Marketing Intelligence
          </span>

        </div>

      </div>


      {/* ========================================
          NAVIGATION
      ======================================== */}

      <nav className="sidebar-nav">

        <p className="nav-label">
          MAIN MENU
        </p>

        <div className="nav-menu">

          {menuItems.map((item) => (

            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `nav-item ${
                  isActive ? "active" : ""
                }`
              }
            >

              <span className="nav-icon">
                {item.icon}
              </span>

              <span className="nav-text">
                {item.name}
              </span>

            </NavLink>

          ))}

        </div>

      </nav>


      {/* ========================================
          SIDEBAR BOTTOM
      ======================================== */}

      <div className="sidebar-bottom">

        {/* Upgrade Card */}

        <div className="upgrade-card">

          <div className="upgrade-icon">
            ✦
          </div>

          <h3>
            Upgrade your plan
          </h3>

          <p>
            Unlock advanced marketing insights
            and analytics.
          </p>

          <button
            type="button"
            className="upgrade-button"
          >
            Upgrade Now
          </button>

        </div>


        {/* User */}

        <div className="sidebar-user">

          <div className="user-avatar">
            A
          </div>

          <div className="sidebar-user-info">

            <strong>
              Admin User
            </strong>

            <span>
              admin@marketiq.com
            </span>

          </div>

        </div>

      </div>

    </aside>
  );
}
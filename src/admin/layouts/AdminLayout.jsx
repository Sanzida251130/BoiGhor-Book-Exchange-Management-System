import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import Topbar from "../components/Topbar.jsx";
import "../styles/admin.css";

const titles = {
  "/admin": "Dashboard Overview",
  "/admin/users": "User Management",
  "/admin/books": "Book Management",
  "/admin/reports": "Reports & Moderation",
  "/admin/exchanges": "Exchange Monitoring",
  "/admin/analytics": "Platform Analytics",
  "/admin/notifications": "Announcements",
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const title = titles[pathname] || "Admin";

  return (
    <div className="admin-root">
      <div className="admin-shell">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="admin-main">
          <Topbar title={title} onMenuClick={() => setSidebarOpen((v) => !v)} />
          <main className="admin-content">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

/**
 * Route guard: JWT required + role === admin.
 * Syncs profile from API so promoted admins work without re-login.
 */
export default function ProtectedAdminRoute() {
  const { bootstrapping, isAuthenticated, isAdmin, refreshUser } = useAuth();
  const [syncing, setSyncing] = useState(true);

  useEffect(() => {
    if (bootstrapping) return;
    if (!isAuthenticated) {
      setSyncing(false);
      return;
    }
    let cancelled = false;
    refreshUser()
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setSyncing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [bootstrapping, isAuthenticated, refreshUser]);

  if (bootstrapping || syncing) {
    return (
      <div className="admin-loading">
        <p>Loading admin session…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: "/admin" }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

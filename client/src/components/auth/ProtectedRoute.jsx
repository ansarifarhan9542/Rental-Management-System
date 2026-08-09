import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ADMIN_ROLES = ["admin", "system_admin", "store_staff"];

/**
 * Wrap a route to require authentication.
 * adminOnly=true also checks for admin/system_admin/store_staff roles.
 */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isLoggedIn, user, loading } = useAuth();
  const location = useLocation();

  const isAdmin = ADMIN_ROLES.includes(user?.role);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!isLoggedIn) {
    const target = adminOnly ? "/admin/login" : "/login";
    return <Navigate to={target} state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

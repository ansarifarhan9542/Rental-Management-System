import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  Search, UserCheck, UserX, Mail, Phone,
  Users, Shield, RefreshCw, ChevronLeft, ChevronRight,
} from "lucide-react";
import api from "../../services/api";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";

const listUsers     = (params) => api.get("/admin/users", { params });
const setUserStatus = (id, status) => api.patch(`/admin/users/${id}/status`, { status });

const ROLE_STYLE = {
  admin:        "bg-purple-100 text-purple-700",
  system_admin: "bg-red-100    text-red-700",
  store_staff:  "bg-blue-100   text-blue-700",
  portal_user:  "bg-slate-100  text-slate-600",
};

const STATUS_STYLE = {
  active:   "bg-green-100 text-green-700",
  inactive: "bg-slate-100 text-slate-500",
};

function StatusToggle({ user, onToggle, loading }) {
  const isActive = user.status === "active";
  return (
    <button
      onClick={() => onToggle(user.id, isActive ? "inactive" : "active")}
      disabled={loading}
      title={isActive ? "Deactivate user" : "Activate user"}
      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50
        ${isActive
          ? "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
          : "border border-green-200 bg-green-50 text-green-600 hover:bg-green-100"}`}
    >
      {loading ? <RefreshCw size={12} className="animate-spin" /> : isActive ? <UserX size={12} /> : <UserCheck size={12} />}
      {isActive ? "Deactivate" : "Activate"}
    </button>
  );
}

export default function AdminUsers() {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [toggling,    setToggling]    = useState(null); // userId being toggled
  const [search,      setSearch]      = useState("");
  const [roleFilter,  setRoleFilter]  = useState("all");
  const [statusFilter,setStatusFilter]= useState("all");
  const [page,        setPage]        = useState(1);
  const [total,       setTotal]       = useState(0);
  const LIMIT = 20;

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = { page, limit: LIMIT };
      if (roleFilter   !== "all") params.role   = roleFilter;
      if (statusFilter !== "all") params.status = statusFilter;
      const res  = await listUsers(params);
      const data = res.data?.data || res.data;
      const rows = Array.isArray(data) ? data : data?.rows || [];
      setUsers(rows);
      setTotal(data?.total ?? rows.length);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load users.");
    } finally { setLoading(false); }
  }, [page, roleFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (id, newStatus) => {
    setToggling(id);
    try {
      await setUserStatus(id, newStatus);
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status: newStatus } : u));
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update user status.");
    } finally { setToggling(null); }
  };

  // Client-side search filter
  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (u.name || "").toLowerCase().includes(q) ||
           (u.email || "").toLowerCase().includes(q) ||
           (u.phone || "").toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(total / LIMIT);

  // Stats
  const stats = [
    { label: "Total Users",   value: total,                                    color: "bg-indigo-50 border-indigo-200 text-indigo-600" },
    { label: "Active",        value: users.filter(u => u.status === "active").length,   color: "bg-green-50 border-green-200 text-green-600" },
    { label: "Inactive",      value: users.filter(u => u.status !== "active").length,   color: "bg-slate-50 border-slate-200 text-slate-500" },
    { label: "Admins/Staff",  value: users.filter(u => u.role !== "portal_user").length, color: "bg-purple-50 border-purple-200 text-purple-600" },
  ];

  return (
    <AdminLayout title="User Management">

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map(({ label, value, color }) => (
          <div key={label} className={`rounded-2xl border p-4 ${color}`}>
            <p className="text-xs font-semibold uppercase">{label}</p>
            <p className="mt-1.5 text-2xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or phone…"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
          <option value="all">All Roles</option>
          <option value="portal_user">Portal Users</option>
          <option value="store_staff">Store Staff</option>
          <option value="admin">Admin</option>
          <option value="system_admin">System Admin</option>
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button onClick={load} className="flex items-center gap-2 h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner text="Loading users…" />
      ) : error ? (
        <ErrorAlert message={error} onRetry={load} />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {["User", "Email", "Phone", "Role", "Status", "Joined", "Action"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center">
                      <Users size={36} className="mx-auto mb-3 text-slate-300" />
                      <p className="text-sm text-slate-400">No users found</p>
                    </td>
                  </tr>
                ) : filtered.map((u) => (
                  <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {(u.name || "?").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-800">{u.name || "—"}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Mail size={12} className="text-slate-400" /> {u.email}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {u.phone ? (
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Phone size={12} className="text-slate-400" /> {u.phone}
                        </div>
                      ) : <span className="text-slate-300">—</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_STYLE[u.role] || "bg-slate-100 text-slate-600"}`}>
                        {u.role === "portal_user" ? "Customer" : u.role?.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[u.status] || "bg-slate-100 text-slate-600"}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusToggle user={u} onToggle={handleToggle} loading={toggling === u.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
              <p className="text-xs text-slate-500">
                Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total} users
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                </button>
                <span className="text-sm font-semibold text-slate-700">{page} / {totalPages}</span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}

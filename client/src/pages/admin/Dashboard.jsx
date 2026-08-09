import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  TrendingUp, Clock, Truck, AlertTriangle,
  DollarSign, Shield, Receipt, RotateCcw,
  RefreshCw, Calendar,
} from "lucide-react";
import { getDashboard, runOverdueScan } from "../../services/rentalServise";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";

const RANGES = ["Today", "Last 7 days", "Last 30 days", "Last 90 days"];

const RANGE_DAYS = { "Today": 0, "Last 7 days": 7, "Last 30 days": 30, "Last 90 days": 90 };

function Badge({ children, variant }) {
  const styles = {
    overdue:  "bg-red-100 text-red-700",
    duetoday: "bg-amber-100 text-amber-700",
    ontime:   "bg-green-100 text-green-700",
    today:    "bg-amber-100 text-amber-700",
    tomorrow: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant] || "bg-slate-100 text-slate-600"}`}>
      {children}
    </span>
  );
}

function KpiSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm animate-pulse">
      <div className="flex items-start justify-between">
        <div>
          <div className="h-3 w-24 rounded bg-slate-200 mb-3" />
          <div className="h-8 w-16 rounded bg-slate-200" />
        </div>
        <div className="h-12 w-12 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

function fmt(val) {
  if (val === undefined || val === null) return "—";
  const n = Number(val);
  if (isNaN(n)) return val;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString()}`;
}

function formatDueDate(endDate) {
  if (!endDate) return "";
  const end  = new Date(endDate);
  const now  = new Date();
  const diff = Math.floor((end - now) / (1000 * 60 * 60 * 24));
  if (diff < 0)  return "Overdue";
  if (diff === 0) return "Due Today";
  if (diff === 1) return "Tomorrow";
  return end.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export default function Dashboard() {
  const [range,    setRange]    = useState("Last 30 days");
  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [scanning, setScanning] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const days  = RANGE_DAYS[range] || 30;
      const to    = new Date();
      const from  = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      const params = {
        from: days === 0 ? to.toISOString().slice(0, 10) : from.toISOString().slice(0, 10),
        to:   to.toISOString().slice(0, 10),
      };
      const res  = await getDashboard(params);
      setData(res.data?.data || res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  const handleRefresh = async () => {
    setScanning(true);
    try {
      await runOverdueScan();
    } catch { /* ignore */ }
    finally { setScanning(false); }
    fetchDashboard();
  };

  /* ── Build KPIs from real data ────────────────── */
  const kpis = data ? [
    { label: "Active Rentals",      value: data.kpis?.activeRentals ?? "—",  icon: TrendingUp,    color: "bg-blue-50 text-blue-600",     border: "border-blue-200"   },
    { label: "Due Today",           value: data.kpis?.dueToday ?? "—",        icon: Clock,         color: "bg-amber-50 text-amber-600",   border: "border-amber-200"  },
    { label: "Pickups Today",       value: data.kpis?.pickupsToday ?? "—",    icon: Truck,         color: "bg-indigo-50 text-indigo-600", border: "border-indigo-200" },
    { label: "Overdue Rentals",     value: data.kpis?.overdueCount ?? "—",    icon: AlertTriangle, color: "bg-red-50 text-red-600",       border: "border-red-200"    },
    { label: "Revenue",             value: fmt(data.kpis?.revenue),            icon: DollarSign,    color: "bg-green-50 text-green-600",   border: "border-green-200"  },
    { label: "Deposits Held",       value: fmt(data.kpis?.depositsHeld),       icon: Shield,        color: "bg-purple-50 text-purple-600", border: "border-purple-200" },
    { label: "Late Fees Collected", value: fmt(data.kpis?.lateFeeCollected),   icon: Receipt,       color: "bg-orange-50 text-orange-600", border: "border-orange-200" },
    { label: "Returns Today",       value: data.kpis?.returnsToday ?? "—",     icon: RotateCcw,     color: "bg-teal-50 text-teal-600",     border: "border-teal-200"   },
  ] : [];

  return (
    <AdminLayout title="Operations Dashboard">

      {/* Header row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Real-time visibility into rental operations</p>
        <div className="flex items-center gap-3">
          <select value={range} onChange={(e) => setRange(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-300">
            {RANGES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <button
            onClick={handleRefresh}
            disabled={scanning}
            className="flex items-center gap-2 h-9 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-60"
          >
            <RefreshCw size={14} className={scanning ? "animate-spin" : ""} />
            {scanning ? "Scanning…" : "Refresh"}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {error ? (
        <ErrorAlert message={error} onRetry={fetchDashboard} />
      ) : (
        <>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => <KpiSkeleton key={i} />)
              : kpis.map(({ label, value, icon: Icon, color, border }) => (
                <div key={label} className={`rounded-2xl border ${border} bg-white p-5 shadow-sm hover:shadow-md transition-shadow`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                      <p className="mt-2 text-3xl font-extrabold text-slate-900">{value}</p>
                    </div>
                    <div className={`rounded-xl p-3 ${color}`}><Icon size={20} /></div>
                  </div>
                </div>
              ))
            }
          </div>

          {!loading && data && (
            <div className="grid gap-6 lg:grid-cols-3">

              {/* OVERDUE RENTALS */}
              <div className="lg:col-span-2 rounded-2xl border border-red-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-red-500" />
                    <h2 className="text-sm font-bold text-slate-900">Overdue Rentals</h2>
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                      {data.overdueOrders?.length || 0}
                    </span>
                  </div>
                  <a href="/admin/returns" className="text-xs font-semibold text-indigo-600 hover:underline">View all →</a>
                </div>
                {data.overdueOrders?.length === 0 ? (
                  <p className="px-6 py-8 text-center text-sm text-slate-400">No overdue rentals 🎉</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-left">
                          {["Order", "Customer", "Product", "Days Late", "Late Fee", "Deposit"].map((h) => (
                            <th key={h} className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {data.overdueOrders?.slice(0, 8).map((o) => {
                          const daysLate = o.days_late || Math.floor((Date.now() - new Date(o.end_date)) / (1000 * 60 * 60 * 24));
                          const penalty  = Number(o.late_fee_applied || o.penalty || 0);
                          const deposit  = Number(o.deposit_amount || 0);
                          return (
                            <tr key={o.id} className="border-b border-slate-50 hover:bg-red-50/50 transition-colors">
                              <td className="px-4 py-3 font-semibold text-indigo-600">#{o.id}</td>
                              <td className="px-4 py-3 text-slate-700">{o.user_name || o.customer || "—"}</td>
                              <td className="px-4 py-3 text-slate-600 max-w-[130px] truncate">{o.product_name || "—"}</td>
                              <td className="px-4 py-3">
                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">{daysLate}d</span>
                              </td>
                              <td className="px-4 py-3 font-semibold text-red-600">₹{penalty.toLocaleString()}</td>
                              <td className="px-4 py-3 text-slate-600">₹{deposit.toLocaleString()}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* UPCOMING RETURNS */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div className="flex items-center gap-2">
                    <RotateCcw size={16} className="text-teal-500" />
                    <h2 className="text-sm font-bold text-slate-900">Upcoming Returns</h2>
                  </div>
                </div>
                {data.upcomingReturns?.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-slate-400">No upcoming returns</p>
                ) : (
                  <ul className="divide-y divide-slate-50">
                    {data.upcomingReturns?.slice(0, 6).map((r) => {
                      const label = formatDueDate(r.end_date);
                      const variant = label === "Due Today" ? "duetoday" : label === "Overdue" ? "overdue" : "ontime";
                      return (
                        <li key={r.id} className="flex items-start gap-3 px-5 py-4">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700">
                            {(r.user_name || r.customer || "?").charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">{r.user_name || r.customer || "Customer"}</p>
                            <p className="truncate text-xs text-slate-500">{r.product_name || "Product"}</p>
                            <div className="mt-1 flex items-center gap-2">
                              <Calendar size={11} className="text-slate-400" />
                              <span className="text-xs text-slate-400">{label}</span>
                              <Badge variant={variant}>{label}</Badge>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* UPCOMING PICKUPS */}
          {!loading && data?.upcomingPickups?.length > 0 && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div className="flex items-center gap-2">
                  <Truck size={18} className="text-indigo-500" />
                  <h2 className="text-sm font-bold text-slate-900">Upcoming Pickups</h2>
                </div>
                <a href="/admin/pickups" className="text-xs font-semibold text-indigo-600 hover:underline">View schedule →</a>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-left">
                      {["Order", "Customer", "Product", "Scheduled", "Status"].map((h) => (
                        <th key={h} className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.upcomingPickups.slice(0, 6).map((p) => {
                      const sched = p.scheduled_at ? new Date(p.scheduled_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
                      return (
                        <tr key={p.id || p.order_id} className="border-b border-slate-50 hover:bg-indigo-50/40 transition-colors">
                          <td className="px-4 py-3 font-semibold text-indigo-600">#{p.order_id || p.id}</td>
                          <td className="px-4 py-3 text-slate-700">{p.user_name || p.customer || "—"}</td>
                          <td className="px-4 py-3 text-slate-600">{p.product_name || "—"}</td>
                          <td className="px-4 py-3 font-medium text-slate-700">{sched}</td>
                          <td className="px-4 py-3">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === "Pending" ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"}`}>
                              {p.status || "Pending"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}

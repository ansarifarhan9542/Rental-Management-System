import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  TrendingUp,
  Clock,
  Truck,
  AlertTriangle,
  DollarSign,
  Shield,
  Receipt,
  RotateCcw,
  RefreshCw,
  Calendar,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────
   MOCK DATA
   Replace with real API calls to GET /api/operations/dashboard
───────────────────────────────────────────────────────────────── */

const kpis = [
  { label: "Active Rentals",      value: 48,       icon: TrendingUp,    color: "bg-blue-50 text-blue-600",     border: "border-blue-200"   },
  { label: "Due Today",           value: 7,        icon: Clock,         color: "bg-amber-50 text-amber-600",   border: "border-amber-200"  },
  { label: "Upcoming Pickups",    value: 12,       icon: Truck,         color: "bg-indigo-50 text-indigo-600", border: "border-indigo-200" },
  { label: "Overdue Rentals",     value: 5,        icon: AlertTriangle, color: "bg-red-50 text-red-600",       border: "border-red-200"    },
  { label: "Revenue (30d)",       value: "₹1.24L", icon: DollarSign,    color: "bg-green-50 text-green-600",   border: "border-green-200"  },
  { label: "Deposits Held",       value: "₹84K",   icon: Shield,        color: "bg-purple-50 text-purple-600", border: "border-purple-200" },
  { label: "Late Fees Collected", value: "₹12.5K", icon: Receipt,       color: "bg-orange-50 text-orange-600", border: "border-orange-200" },
  { label: "Returns Today",       value: 9,        icon: RotateCcw,     color: "bg-teal-50 text-teal-600",     border: "border-teal-200"   },
];

const overdueOrders = [
  { id: "ORD-1042", customer: "Priya Sharma",  product: "Canon EOS R6",        daysLate: 3, penalty: "₹2,550", deposit: "₹8,500" },
  { id: "ORD-1038", customer: "Rahul Mehta",   product: "MacBook Pro 14\"",    daysLate: 5, penalty: "₹3,500", deposit: "₹10,500"},
  { id: "ORD-1031", customer: "Neha Singh",    product: "JBL Speaker System",  daysLate: 1, penalty: "₹450",  deposit: "₹2,700" },
  { id: "ORD-1027", customer: "Arjun Patel",   product: "Epson Projector",     daysLate: 7, penalty: "₹4,200", deposit: "₹9,000" },
  { id: "ORD-1019", customer: "Suhana Khan",   product: "DJI Ronin Gimbal",    daysLate: 2, penalty: "₹1,800", deposit: "₹6,500" },
];

const upcomingPickups = [
  { id: "ORD-1060", customer: "Aditya Gupta",  product: "Sony Alpha A7 IV",   time: "10:00 AM", date: "Today"    },
  { id: "ORD-1058", customer: "Misha Patel",   product: "DeWalt Drill Kit",   time: "11:30 AM", date: "Today"    },
  { id: "ORD-1055", customer: "Ravi Shankar",  product: "LED Lighting Kit",   time: "02:00 PM", date: "Today"    },
  { id: "ORD-1052", customer: "Anjali Verma",  product: "GoPro HERO 12",      time: "09:00 AM", date: "Tomorrow" },
  { id: "ORD-1049", customer: "Dev Kapoor",    product: "Portable PA System", time: "04:00 PM", date: "Tomorrow" },
];

const upcomingReturns = [
  { id: "ORD-1008", customer: "Kartik Rao",   product: "Canon EOS R6",      dueDate: "Today",    status: "Due Today" },
  { id: "ORD-1012", customer: "Pooja Nair",   product: "Dell XPS 15",       dueDate: "Today",    status: "Due Today" },
  { id: "ORD-1017", customer: "Suresh Kumar", product: "Epson Projector",   dueDate: "Tomorrow", status: "On Time"   },
  { id: "ORD-1021", customer: "Anita Roy",    product: "Shure Microphone",  dueDate: "Aug 12",   status: "On Time"   },
  { id: "ORD-1025", customer: "Vikram Das",   product: "MacBook Pro 14\"",  dueDate: "Aug 13",   status: "On Time"   },
];

const RANGES = ["Today", "Last 7 days", "Last 30 days", "Last 90 days"];

/* ─────────────────────────────────────────────────────────────────
   COMPONENT
───────────────────────────────────────────────────────────────── */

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

export default function Dashboard() {
  const [range, setRange] = useState("Last 30 days");

  return (
    <AdminLayout title="Operations Dashboard">

      {/* ── Header row ──────────────────────────────────── */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Real-time visibility into rental operations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-indigo-300"
          >
            {RANGES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <button className="flex items-center gap-2 h-9 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 transition">
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── KPI Cards ───────────────────────────────────── */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, color, border }) => (
          <div
            key={label}
            className={`rounded-2xl border ${border} bg-white p-5 shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">{value}</p>
              </div>
              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Bottom grid ─────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-3">

        {/* OVERDUE RENTALS */}
        <div className="lg:col-span-2 rounded-2xl border border-red-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-red-500" />
              <h2 className="text-sm font-bold text-slate-900">Overdue Rentals</h2>
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600">
                {overdueOrders.length}
              </span>
            </div>
            <a href="/admin/returns" className="text-xs font-semibold text-indigo-600 hover:underline">
              View all →
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left">
                  <th className="px-6 py-3 text-xs font-semibold uppercase text-slate-400">Order</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Customer</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Product</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Days Late</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Penalty</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Deposit</th>
                </tr>
              </thead>
              <tbody>
                {overdueOrders.map((o) => (
                  <tr key={o.id} className="border-b border-slate-50 hover:bg-red-50/50 transition-colors">
                    <td className="px-6 py-3 font-semibold text-indigo-600">{o.id}</td>
                    <td className="px-4 py-3 text-slate-700">{o.customer}</td>
                    <td className="px-4 py-3 text-slate-600">{o.product}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">
                        {o.daysLate}d late
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-red-600">{o.penalty}</td>
                    <td className="px-4 py-3 text-slate-600">{o.deposit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* UPCOMING RETURNS */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <RotateCcw size={16} className="text-teal-500" />
              <h2 className="text-sm font-bold text-slate-900">Upcoming Returns</h2>
            </div>
          </div>
          <ul className="divide-y divide-slate-50">
            {upcomingReturns.map((r) => (
              <li key={r.id} className="flex items-start gap-3 px-5 py-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700">
                  {r.customer.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{r.customer}</p>
                  <p className="truncate text-xs text-slate-500">{r.product}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <Calendar size={11} className="text-slate-400" />
                    <span className="text-xs text-slate-400">{r.dueDate}</span>
                    <Badge variant={r.status === "Due Today" ? "duetoday" : "ontime"}>
                      {r.status}
                    </Badge>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Upcoming Pickups ────────────────────────────── */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Truck size={18} className="text-indigo-500" />
            <h2 className="text-sm font-bold text-slate-900">Upcoming Pickups</h2>
          </div>
          <a href="/admin/pickups" className="text-xs font-semibold text-indigo-600 hover:underline">
            View schedule →
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left">
                <th className="px-6 py-3 text-xs font-semibold uppercase text-slate-400">Order</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Customer</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Product</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Scheduled</th>
                <th className="px-4 py-3 text-xs font-semibold uppercase text-slate-400">Date</th>
              </tr>
            </thead>
            <tbody>
              {upcomingPickups.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-indigo-50/40 transition-colors">
                  <td className="px-6 py-3 font-semibold text-indigo-600">{p.id}</td>
                  <td className="px-4 py-3 text-slate-700">{p.customer}</td>
                  <td className="px-4 py-3 text-slate-600">{p.product}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">{p.time}</td>
                  <td className="px-4 py-3">
                    <Badge variant={p.date === "Today" ? "today" : "tomorrow"}>{p.date}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </AdminLayout>
  );
}

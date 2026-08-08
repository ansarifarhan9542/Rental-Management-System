import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { Calendar, CheckSquare, Scan, X, Check, Clock } from "lucide-react";

/* ─────────────────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────────────────── */
const INITIAL_PICKUPS = [
  { id: "ORD-1060", customer: "Aditya Gupta",  phone: "9876543210", product: "Sony Alpha A7 IV",    time: "10:00 AM", deliveryMode: "Store Pickup", status: "Pending"   },
  { id: "ORD-1058", customer: "Misha Patel",   phone: "9123456780", product: "DeWalt Drill Kit",    time: "11:30 AM", deliveryMode: "Store Pickup", status: "Pending"   },
  { id: "ORD-1055", customer: "Ravi Shankar",  phone: "9988776655", product: "LED Lighting Kit",    time: "02:00 PM", deliveryMode: "Delivery",     status: "Pending"   },
  { id: "ORD-1052", customer: "Anjali Verma",  phone: "9001122334", product: "GoPro HERO 12",       time: "09:00 AM", deliveryMode: "Store Pickup", status: "Confirmed" },
  { id: "ORD-1049", customer: "Dev Kapoor",    phone: "9554433221", product: "Portable PA System",  time: "04:00 PM", deliveryMode: "Store Pickup", status: "Confirmed" },
  { id: "ORD-1044", customer: "Priya Sharma",  phone: "9812345678", product: "Shure SM58 Mic",      time: "01:00 PM", deliveryMode: "Delivery",     status: "Cancelled" },
];

const EMPTY_CHECKLIST = {
  productInspected: false,
  accessoriesPresent: false,
  cleaningDone: false,
  packagingOk: false,
  scannedSku: "",
  notes: "",
};

const STATUS_STYLE = {
  Pending:   "bg-amber-100 text-amber-700",
  Confirmed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

const MODE_STYLE = {
  "Store Pickup": "bg-indigo-50 text-indigo-700",
  Delivery:       "bg-teal-50 text-teal-700",
};

/* ─────────────────────────────────────────────────────
   CONFIRM MODAL
───────────────────────────────────────────────────── */
function ConfirmModal({ order, onClose, onConfirm }) {
  const [checklist, setChecklist] = useState(EMPTY_CHECKLIST);

  const toggle = (key) => setChecklist((c) => ({ ...c, [key]: !c[key] }));
  const allChecked = checklist.productInspected && checklist.accessoriesPresent && checklist.packagingOk;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Confirm Pickup</h3>
            <p className="text-xs text-slate-500 mt-0.5">{order.id} — {order.customer}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
        </div>

        <div className="space-y-4 p-6">
          {/* Product info */}
          <div className="rounded-xl bg-indigo-50 px-4 py-3">
            <p className="text-xs font-semibold text-indigo-500 uppercase">Product</p>
            <p className="mt-0.5 font-bold text-indigo-900">{order.product}</p>
          </div>

          {/* Checklist */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase text-slate-400 flex items-center gap-1.5">
              <CheckSquare size={13} /> Pickup Checklist
            </p>
            {[
              ["productInspected",    "Product inspected & in good condition"],
              ["accessoriesPresent",  "All accessories present"],
              ["cleaningDone",        "Cleaned and ready for customer"],
              ["packagingOk",         "Packaging / carry case provided"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => toggle(key)}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition
                    ${checklist[key] ? "border-indigo-600 bg-indigo-600" : "border-slate-300"}`}
                >
                  {checklist[key] && <Check size={12} className="text-white" />}
                </div>
                <span className="text-sm text-slate-700">{label}</span>
              </label>
            ))}
          </div>

          {/* Barcode scan */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-400">
              <Scan size={13} /> Barcode / QR Scan (optional)
            </label>
            <input
              value={checklist.scannedSku}
              onChange={(e) => setChecklist((c) => ({ ...c, scannedSku: e.target.value }))}
              placeholder="Scan or type SKU..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Notes</label>
            <textarea
              value={checklist.notes}
              onChange={(e) => setChecklist((c) => ({ ...c, notes: e.target.value }))}
              rows={2}
              placeholder="Any remarks..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button
            disabled={!allChecked}
            onClick={() => onConfirm(order.id, checklist)}
            className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Confirm Pickup
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────── */
export default function Pickups() {
  const [pickups, setPickups] = useState(INITIAL_PICKUPS);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [modal, setModal] = useState(null);

  const today = new Date().toISOString().split("T")[0];
  const isToday = selectedDate === today;

  const handleConfirm = (orderId, checklist) => {
    setPickups((prev) =>
      prev.map((p) => (p.id === orderId ? { ...p, status: "Confirmed" } : p))
    );
    setModal(null);
    // In real app: await confirmPickup(orderId, { checklist });
    alert(`✅ Pickup confirmed for ${orderId}. Customer notification sent.`);
  };

  const pending   = pickups.filter((p) => p.status === "Pending");
  const confirmed = pickups.filter((p) => p.status === "Confirmed");
  const cancelled = pickups.filter((p) => p.status === "Cancelled");

  return (
    <AdminLayout title="Pickup Schedule">

      {/* ── Date picker ──────────────────────────── */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
          {isToday && (
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">Today</span>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />{pending.length} Pending</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-green-400" />{confirmed.length} Confirmed</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-400" />{cancelled.length} Cancelled</span>
        </div>
      </div>

      {/* ── Table ────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-400">Order</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Product</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Time</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Mode</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Action</th>
              </tr>
            </thead>
            <tbody>
              {pickups.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-indigo-600">{p.id}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-800">{p.customer}</p>
                    <p className="text-xs text-slate-400">{p.phone}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{p.product}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Clock size={13} className="text-slate-400" />
                      {p.time}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${MODE_STYLE[p.deliveryMode]}`}>
                      {p.deliveryMode}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[p.status]}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {p.status === "Pending" ? (
                      <button
                        onClick={() => setModal(p)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                      >
                        Confirm Pickup
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <ConfirmModal order={modal} onClose={() => setModal(null)} onConfirm={handleConfirm} />
      )}
    </AdminLayout>
  );
}

import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { Calendar, CheckSquare, Scan, X, Check, Clock, RefreshCw } from "lucide-react";
import { getPickupSchedule, confirmPickup } from "../../services/rentalServise";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";

/* ─────────────────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────────────────── */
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
  const [pickups,      setPickups]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [modal,        setModal]        = useState(null);
  const [confirming,   setConfirming]   = useState(false);

  const today   = new Date().toISOString().split("T")[0];
  const isToday = selectedDate === today;

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res  = await getPickupSchedule({ date: selectedDate });
      const data = res.data?.data || res.data || [];
      setPickups(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load pickup schedule.");
    } finally { setLoading(false); }
  }, [selectedDate]);

  useEffect(() => { load(); }, [load]);

  const handleConfirm = async (orderId, checklist) => {
    setConfirming(true);
    try {
      await confirmPickup(orderId, { checklist });
      setPickups((prev) => prev.map((p) => (p.order_id === orderId || p.id === orderId ? { ...p, status: "Confirmed" } : p)));
      setModal(null);
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to confirm pickup.");
    } finally { setConfirming(false); }
  };

  const pending   = pickups.filter((p) => p.status === "Pending");
  const confirmed = pickups.filter((p) => p.status === "Confirmed");
  const cancelled = pickups.filter((p) => p.status === "Cancelled");

  return (
    <AdminLayout title="Pickup Schedule">

      {/* Date picker + refresh */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="date" value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          {isToday && <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">Today</span>}
          <button onClick={load} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />{pending.length} Pending</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-green-400" />{confirmed.length} Confirmed</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-400" />{cancelled.length} Cancelled</span>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading pickup schedule…" />
      ) : error ? (
        <ErrorAlert message={error} onRetry={load} />
      ) : (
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
              {pickups.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-400">No pickups scheduled for this date</td></tr>
              )}
              {pickups.map((p) => {
                const orderId = p.order_id || p.id;
                const time    = p.scheduled_at ? new Date(p.scheduled_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : p.time || "—";
                const mode    = p.delivery_mode || p.deliveryMode || "Store Pickup";
                return (
                  <tr key={orderId} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-indigo-600">#{orderId}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">{p.user_name || p.customer || "—"}</p>
                      <p className="text-xs text-slate-400">{p.phone || ""}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{p.product_name || p.product || "—"}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock size={13} className="text-slate-400" />{time}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${MODE_STYLE[mode] || "bg-slate-100 text-slate-600"}`}>{mode}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[p.status] || "bg-slate-100 text-slate-600"}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      {p.status === "Pending" ? (
                        <button onClick={() => setModal(p)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition">
                          Confirm Pickup
                        </button>
                      ) : (<span className="text-xs text-slate-400">—</span>)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {modal && (
        <ConfirmModal
          order={{ ...modal, id: modal.order_id || modal.id, customer: modal.user_name || modal.customer, product: modal.product_name || modal.product }}
          onClose={() => setModal(null)}
          onConfirm={(id, checklist) => handleConfirm(id, checklist)}
        />
      )}
    </AdminLayout>
  );
}

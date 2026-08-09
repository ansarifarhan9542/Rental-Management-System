import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  AlertTriangle, Clock, Check, X, Shield, AlertCircle, ReceiptText,
} from "lucide-react";
import { getReturnSchedule, confirmReturn } from "../../services/rentalServise";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";

/* ─────────────────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────
   SETTLEMENT MODAL
───────────────────────────────────────────────────── */
function ReturnModal({ order, onClose, onConfirm }) {
  const [damageFlag, setDamageFlag]         = useState(false);
  const [damageCharge, setDamageCharge]     = useState("");
  const [accessories, setAccessories]       = useState(true);
  const [conditionNotes, setConditionNotes] = useState("");
  const [returnedAt, setReturnedAt]         = useState(new Date().toISOString().slice(0, 16));

  const lateFee      = order.daysLate * order.dailyRate;
  const damage       = damageFlag ? (Number(damageCharge) || 0) : 0;
  const totalDeduct  = lateFee + damage;
  const refund       = Math.max(0, order.deposit - totalDeduct);
  const isFullRefund = totalDeduct === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Confirm Return</h3>
            <p className="text-xs text-slate-500 mt-0.5">{order.id} — {order.customer}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
        </div>

        <div className="space-y-5 p-6">
          {/* Return datetime */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Return Date & Time</label>
            <input
              type="datetime-local"
              value={returnedAt}
              onChange={(e) => setReturnedAt(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Condition */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Condition Inspection Notes</label>
            <textarea
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              rows={2}
              placeholder="Describe the product condition..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Accessories */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setAccessories((v) => !v)}
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition
                ${accessories ? "border-green-600 bg-green-600" : "border-slate-300"}`}
            >
              {accessories && <Check size={12} className="text-white" />}
            </div>
            <span className="text-sm font-medium text-slate-700">All accessories returned & verified</span>
          </label>

          {/* Damage */}
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setDamageFlag((v) => !v)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition
                  ${damageFlag ? "border-red-600 bg-red-600" : "border-slate-300"}`}
              >
                {damageFlag && <Check size={12} className="text-white" />}
              </div>
              <span className="text-sm font-medium text-slate-700">Damage reported</span>
            </label>
            {damageFlag && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Damage Charge (₹)</label>
                <input
                  type="number"
                  value={damageCharge}
                  onChange={(e) => setDamageCharge(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-red-300"
                />
              </div>
            )}
          </div>

          {/* Settlement preview */}
          <div className={`rounded-xl border p-4 ${isFullRefund ? "border-green-200 bg-green-50" : "border-amber-200 bg-amber-50"}`}>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase text-slate-500">
              <Shield size={13} /> Deposit Settlement Preview
            </p>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Security Deposit</span>
                <span className="font-semibold text-slate-800">₹{order.deposit.toLocaleString()}</span>
              </div>
              {order.daysLate > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>Late Fee ({order.daysLate}d × ₹{order.dailyRate.toLocaleString()})</span>
                  <span>− ₹{lateFee.toLocaleString()}</span>
                </div>
              )}
              {damage > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>Damage Charge</span>
                  <span>− ₹{damage.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold">
                <span className="text-slate-800">Refund to Customer</span>
                <span className={refund === order.deposit ? "text-green-600" : "text-amber-600"}>
                  ₹{refund.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button
            onClick={() => onConfirm(order.id, { conditionNotes, damageFlag, damageCharge: damage, accessoriesVerified: accessories, returnedAt, lateFee, refund })}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
          >
            Confirm Return & Settle
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   STATUS BADGE
───────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const map = {
    Overdue:  "bg-red-100 text-red-700",
    DueToday: "bg-amber-100 text-amber-700",
    Active:   "bg-green-100 text-green-700",
    Returned: "bg-slate-100 text-slate-500",
  };
  const label = status === "DueToday" ? "Due Today" : status;
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status] || "bg-slate-100 text-slate-600"}`}>
      {label}
    </span>
  );
}

/* ─────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────── */
export default function Returns() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [modal,   setModal]   = useState(null);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res  = await getReturnSchedule();
      const data = res.data?.data || res.data || [];
      // Normalise to UI shape
      const rows = (Array.isArray(data) ? data : []).map((o) => {
        const endMs    = new Date(o.end_date).getTime();
        const nowMs    = Date.now();
        const daysLate = Math.max(0, Math.floor((nowMs - endMs) / (1000 * 60 * 60 * 24)));
        let status = o.status || "Active";
        if (status === "active" || status === "Active") {
          if (daysLate > 0)             status = "Overdue";
          else if (endMs - nowMs < 86400000) status = "DueToday";
          else                          status = "Active";
        }
        return {
          ...o,
          id:        o.id,
          customer:  o.user_name  || o.customer  || "—",
          product:   o.product_name || o.product || "—",
          endDate:   o.end_date,
          deposit:   Number(o.deposit_amount || o.deposit || 0),
          dailyRate: Number(o.base_price_per_day || o.dailyRate || 0),
          daysLate,
          status,
        };
      });
      setOrders(rows);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load returns.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const overdue  = orders.filter((o) => o.status === "Overdue");
  const dueToday = orders.filter((o) => o.status === "DueToday");
  const active   = orders.filter((o) => o.status === "Active");

  const handleConfirm = async (orderId, data) => {
    setConfirming(true);
    try {
      const res    = await confirmReturn(orderId, data);
      const result = res.data?.data || res.data;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: "Returned" } : o)));
      setModal(null);
      const refund = result?.refundAmount ?? data.refund;
      alert(`✅ Return confirmed!\nRefund to customer: ₹${Number(refund).toLocaleString()}\n${data.lateFee > 0 ? `Late fee deducted: ₹${data.lateFee.toLocaleString()}` : "Full deposit refunded."}`);
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to confirm return.");
    } finally { setConfirming(false); }
  };

  const tableOrders = [...overdue, ...dueToday, ...active];

  if (loading) return <AdminLayout title="Returns &amp; Deposit Settlement"><LoadingSpinner text="Loading returns…" /></AdminLayout>;
  if (error)   return <AdminLayout title="Returns &amp; Deposit Settlement"><ErrorAlert message={error} onRetry={load} /></AdminLayout>;

  return (
    <AdminLayout title="Returns &amp; Deposit Settlement">

      {/* Summary cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {[
          { label: "Overdue",   count: overdue.length,   color: "bg-red-50 border-red-200 text-red-600",   icon: AlertTriangle },
          { label: "Due Today", count: dueToday.length,  color: "bg-amber-50 border-amber-200 text-amber-600", icon: Clock },
          { label: "Active",    count: active.length,    color: "bg-green-50 border-green-200 text-green-600", icon: Check },
          { label: "Late Fee Total", count: `₹${overdue.reduce((s, o) => s + o.daysLate * o.dailyRate, 0).toLocaleString()}`, color: "bg-purple-50 border-purple-200 text-purple-600", icon: ReceiptText },
        ].map(({ label, count, color, icon: Icon }) => (
          <div key={label} className={`rounded-2xl border p-4 ${color} bg-opacity-50`}>
            <div className="flex items-center gap-2">
              <Icon size={16} />
              <span className="text-xs font-semibold uppercase">{label}</span>
            </div>
            <p className="mt-2 text-2xl font-extrabold">{count}</p>
          </div>
        ))}
      </div>

      {/* ── Overdue alert ────────────────────────── */}
      {overdue.length > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
          <p className="text-sm text-red-700">
            <span className="font-bold">{overdue.length} overdue rental{overdue.length > 1 ? "s" : ""}</span> require{overdue.length === 1 ? "s" : ""} immediate attention.
            Late fees are accumulating — please process these returns as soon as possible.
          </p>
        </div>
      )}

      {/* ── Table ────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-400">Order</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Product</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Due Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Deposit</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Late Fee Est.</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Action</th>
              </tr>
            </thead>
            <tbody>
              {tableOrders.map((o) => (
                <tr
                  key={o.id}
                  className={`border-b border-slate-50 transition-colors
                    ${o.status === "Overdue" ? "bg-red-50/40 hover:bg-red-50" : "hover:bg-slate-50/60"}`}
                >
                  <td className="px-5 py-3.5 font-semibold text-indigo-600">{o.id}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">{o.customer}</td>
                  <td className="px-4 py-3.5 text-slate-600">{o.product}</td>
                  <td className="px-4 py-3.5 text-slate-600">{new Date(o.endDate).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" })}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-700">₹{o.deposit.toLocaleString()}</td>
                  <td className="px-4 py-3.5">
                    {o.daysLate > 0 ? (
                      <span className="font-semibold text-red-600">₹{(o.daysLate * o.dailyRate).toLocaleString()}</span>
                    ) : (
                      <span className="text-green-600 font-semibold">None</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => setModal(o)}
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition"
                    >
                      Process Return
                    </button>
                  </td>
                </tr>
              ))}
              {tableOrders.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-400">No active returns</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <ReturnModal order={modal} onClose={() => setModal(null)} onConfirm={handleConfirm} />
      )}
    </AdminLayout>
  );
}

import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Package, ArrowLeft, Download, Shield, Clock,
  MapPin, CreditCard, Check, AlertTriangle, ChevronRight,
  RefreshCw, CalendarDays,
} from "lucide-react";
import Navbar from "../../components/Home/Navbar";
import Footer from "../../components/Home/Footer";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import { getOrder, downloadInvoice } from "../../services/rentalServise";

const STATUS_CONFIG = {
  Pending:   { color: "bg-slate-100 text-slate-600",   icon: Clock,          label: "Pending"        },
  Confirmed: { color: "bg-blue-100 text-blue-700",     icon: Check,          label: "Confirmed"      },
  PickedUp:  { color: "bg-indigo-100 text-indigo-700", icon: Package,        label: "Picked Up"      },
  Active:    { color: "bg-green-100 text-green-700",   icon: Check,          label: "Active Rental"  },
  Overdue:   { color: "bg-red-100 text-red-700",       icon: AlertTriangle,  label: "Overdue"        },
  Returned:  { color: "bg-slate-100 text-slate-600",   icon: Check,          label: "Returned"       },
  Cancelled: { color: "bg-amber-100 text-amber-700",   icon: AlertTriangle,  label: "Cancelled"      },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${cfg.color}`}>
      <Icon size={13} /> {cfg.label}
    </span>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-slate-800 text-right max-w-[60%]">{value || "—"}</span>
    </div>
  );
}

/* Timeline steps derived from order status */
function getTimeline(status) {
  const all = [
    { key: "Pending",   label: "Order Placed"   },
    { key: "Confirmed", label: "Confirmed"       },
    { key: "PickedUp",  label: "Picked Up"       },
    { key: "Active",    label: "In Use"          },
    { key: "Returned",  label: "Returned"        },
  ];
  const statusOrder = ["Pending","Confirmed","PickedUp","Active","Returned"];
  const curIdx = statusOrder.indexOf(status);
  return all.map((step, i) => ({
    ...step,
    done:   curIdx > i,
    active: curIdx === i,
  }));
}

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order,    setOrder]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true); setError(null);
      try {
        const res = await getOrder(id);
        setOrder(res.data?.data || res.data);
      } catch (err) {
        setError(err?.response?.data?.message || "Order not found.");
      } finally { setLoading(false); }
    }
    load();
  }, [id]);

  const handleDownload = async () => {
    if (!order?.invoice_id) { alert("Invoice not available yet."); return; }
    setDownloading(true);
    try {
      const res = await downloadInvoice(order.invoice_id);
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a   = document.createElement("a");
      a.href = url;
      a.download = `invoice-${order.invoice_id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch { alert("Invoice download failed. Please try again."); }
    finally { setDownloading(false); }
  };

  if (loading) return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <div className="flex-1"><LoadingSpinner text="Loading order…" /></div>
      <Footer />
    </div>
  );

  if (error || !order) return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-6 text-center">
        <div>
          <Package size={48} className="mx-auto mb-4 text-slate-300" />
          <h2 className="text-2xl font-bold text-slate-800">{error || "Order not found"}</h2>
          <Link to="/profile" className="mt-4 inline-block text-indigo-600 font-semibold hover:underline">
            ← Back to My Orders
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );

  const timeline = getTimeline(order.status);
  const deposit  = Number(order.deposit_amount || 0);
  const lateFee  = Number(order.late_fee_applied || 0);
  const refund   = Math.max(0, deposit - lateFee);
  const isOverdue = order.status === "Overdue";

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link to="/profile" className="hover:text-indigo-600 font-medium">My Orders</Link>
          <ChevronRight size={14} />
          <span className="font-semibold text-slate-800">Order #{order.id}</span>
        </div>

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Order #{order.id}</h1>
            <p className="mt-1 text-sm text-slate-500">
              Placed on {new Date(order.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
            {order.invoice_id && (
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-60"
              >
                {downloading ? <RefreshCw size={14} className="animate-spin" /> : <Download size={14} />}
                {downloading ? "Downloading…" : "Download Invoice"}
              </button>
            )}
          </div>
        </div>

        {/* Overdue Alert */}
        {isOverdue && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-red-500" />
            <div>
              <p className="text-sm font-bold text-red-700">Your rental is overdue!</p>
              <p className="text-xs text-red-600 mt-0.5">
                Late fees are accruing. Please return the product to the store immediately.
                A late fee of ₹{lateFee.toLocaleString()} has been calculated so far.
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Order Timeline */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-base font-bold text-slate-900">Order Timeline</h2>
              <div className="relative">
                <div className="absolute left-4 top-0 h-full w-0.5 bg-slate-100" />
                {timeline.map((step) => (
                  <div key={step.key} className="relative flex gap-4 pb-5 last:pb-0">
                    <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2
                      ${step.done    ? "border-indigo-600 bg-indigo-600 text-white"
                      : step.active  ? "border-indigo-600 bg-white text-indigo-600"
                                     : "border-slate-200 bg-white text-slate-300"}`}>
                      <Check size={13} />
                    </div>
                    <div className="flex-1 pt-1">
                      <p className={`text-sm font-semibold ${step.active ? "text-indigo-700" : step.done ? "text-slate-700" : "text-slate-400"}`}>
                        {step.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Products */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-100 px-6 py-4">
                <h2 className="text-base font-bold text-slate-900">Rented Products</h2>
              </div>
              {(order.items || []).length === 0 ? (
                <p className="px-6 py-8 text-center text-sm text-slate-400">No items found</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {(order.items || []).map((item, i) => (
                    <div key={i} className="flex items-start gap-4 px-6 py-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                        <Package size={22} className="text-slate-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-800">{item.product_name || `Product #${item.product_id}`}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.quantity > 1 ? `Qty: ${item.quantity} × ` : ""}₹{Number(item.unit_price || 0).toLocaleString()}/day
                        </p>
                        <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <CalendarDays size={11} />
                            {item.start_date ? new Date(item.start_date).toLocaleDateString("en-IN", { day:"2-digit", month:"short" }) : "—"}
                          </span>
                          <span>→</span>
                          <span>
                            {item.end_date ? new Date(item.end_date).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) : "—"}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-800">
                        ₹{(Number(item.unit_price || 0) * Number(item.quantity || 1)).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Delivery Info */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                <MapPin size={16} className="text-indigo-500" /> Delivery / Pickup
              </h2>
              <InfoRow label="Mode"       value={order.delivery_mode === "pickup" ? "Store Pickup" : "Home Delivery"} />
              {order.delivery_mode === "delivery" && order.address && (
                <InfoRow label="Address"  value={`${order.address.street || ""}, ${order.address.city || ""} — ${order.address.pincode || ""}`} />
              )}
              <InfoRow label="Rental Start" value={order.start_date ? new Date(order.start_date).toLocaleDateString("en-IN", { day:"2-digit", month:"long", year:"numeric" }) : "—"} />
              <InfoRow label="Due Return"   value={order.end_date   ? new Date(order.end_date).toLocaleDateString("en-IN",   { day:"2-digit", month:"long", year:"numeric" }) : "—"} />
            </div>
          </div>

          {/* Right column — Order summary */}
          <div className="space-y-6">

            {/* Payment summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                <CreditCard size={16} className="text-indigo-500" /> Payment Summary
              </h2>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Rental Amount</span>
                  <span className="font-semibold text-slate-800">₹{Number(order.subtotal || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Security Deposit</span>
                  <span className="font-semibold text-slate-800">₹{deposit.toLocaleString()}</span>
                </div>
                {lateFee > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Late Fee</span>
                    <span className="font-semibold">−₹{lateFee.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base font-bold text-slate-900">
                  <span>Total Paid</span>
                  <span>₹{Number(order.total_amount || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Deposit Status */}
            <div className={`rounded-2xl border p-5 shadow-sm ${
              order.status === "Returned" ? "border-green-200 bg-green-50" :
              isOverdue ? "border-red-200 bg-red-50" : "border-indigo-200 bg-indigo-50"
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <Shield size={16} className={isOverdue ? "text-red-500" : order.status === "Returned" ? "text-green-600" : "text-indigo-600"} />
                <h3 className="text-sm font-bold text-slate-800">Security Deposit</h3>
              </div>
              <p className={`text-2xl font-extrabold ${isOverdue ? "text-red-700" : order.status === "Returned" ? "text-green-700" : "text-indigo-700"}`}>
                ₹{deposit.toLocaleString()}
              </p>
              {order.status === "Returned" ? (
                <p className="mt-1.5 text-xs font-semibold text-green-700">
                  ✓ ₹{refund.toLocaleString()} refunded to you
                  {lateFee > 0 && ` (₹${lateFee.toLocaleString()} late fee deducted)`}
                </p>
              ) : isOverdue ? (
                <p className="mt-1.5 text-xs text-red-600">
                  Late fee of ₹{lateFee.toLocaleString()} will be deducted on return.
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-indigo-600">
                  Fully refunded on timely return.
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <Link to="/profile"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
                <span className="flex items-center gap-2"><Package size={15} /> All My Orders</span>
                <ChevronRight size={14} />
              </Link>
              <Link to="/catalog"
                className="flex items-center justify-between rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition">
                <span>Rent More Products</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

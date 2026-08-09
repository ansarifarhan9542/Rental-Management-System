import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  Plus, Search, FileText, Check, X, ChevronDown, Download, Send,
} from "lucide-react";
import {
  listQuotations, createQuotation, confirmQuotation,
  updateQuotationStatus, downloadQuotationPdf, adminListProducts,
} from "../../services/rentalServise";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert from "../../components/shared/ErrorAlert";

/* ─────────────────────────────────────────────────────
   STATUS STYLES
───────────────────────────────────────────────────── */
const STATUS_STYLE = {
  Draft: "bg-slate-100 text-slate-600",
  Sent: "bg-blue-100 text-blue-700",
  Confirmed: "bg-green-100 text-green-700",
  Expired: "bg-amber-100 text-amber-700",
  Cancelled: "bg-red-100 text-red-700",
};

const STATUSES = ["Draft", "Sent", "Expired", "Cancelled"];

const EMPTY_FORM = {
  clientName: "", clientEmail: "", clientPhone: "",
  productId: "", days: "1",
};

/* ─────────────────────────────────────────────────────
   CREATE QUOTATION MODAL
───────────────────────────────────────────────────── */
function CreateModal({ products, onClose, onSave, saving }) {
  const [form, setForm] = useState({ ...EMPTY_FORM, productId: products[0]?.id || "" });
  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const selected = products.find((p) => String(p.id) === String(form.productId)) || products[0] || {};
  const price = Number(selected.base_price_per_day || selected.price || 0);
  const deposit = Number(selected.deposit_amount || selected.deposit || 0);
  const subtotal = price * Number(form.days || 1);
  const total = subtotal + deposit;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-900">Create Quotation</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Client Name *</label>
            <input name="clientName" value={form.clientName} onChange={handle} placeholder="e.g. Ravi Events Pvt Ltd"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Client Email</label>
            <input name="clientEmail" type="email" value={form.clientEmail} onChange={handle}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Client Phone</label>
            <input name="clientPhone" value={form.clientPhone} onChange={handle}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Product *</label>
            <select name="productId" value={form.productId} onChange={handle}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Rental Days *</label>
            <input name="days" type="number" min="1" value={form.days} onChange={handle}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div className="sm:col-span-2 rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3">
            <div className="flex justify-between text-sm">
              <span className="text-indigo-600 font-medium">Subtotal</span>
              <span className="font-bold text-indigo-900">₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-indigo-600 font-medium">Security Deposit</span>
              <span className="font-bold text-indigo-900">₹{deposit.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-indigo-200 pt-2 mt-2 text-sm">
              <span className="font-bold text-indigo-800">Total Estimate</span>
              <span className="font-extrabold text-indigo-700">₹{total.toLocaleString()}</span>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button
            onClick={() => onSave({ ...form, selected, subtotal, deposit, total })}
            disabled={!form.clientName || !form.productId || saving}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
          >
            {saving ? "Creating…" : "Create Quotation"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────── */
export default function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(null); // id of quotation being confirmed

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [qRes, pRes] = await Promise.all([listQuotations(), adminListProducts()]);
      setQuotations(qRes.data?.data || qRes.data || []);
      setProducts(pRes.data?.data || pRes.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load quotations.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ── Handlers ─────────────────────────────────────── */
  const handleCreate = async (form) => {
    setSaving(true);
    try {
      const selected = products.find((p) => String(p.id) === String(form.productId));
      const pricePerDay = Number(selected?.base_price_per_day || selected?.price || 0);
      const payload = {
        clientName: form.clientName,
        clientEmail: form.clientEmail || undefined,
        clientPhone: form.clientPhone || undefined,
        items: [{
          productId: Number(form.productId),
          rentalPeriodId: null,
          quantity: 1,
          startDate: new Date().toISOString().slice(0, 10),
          endDate: (() => {
            const d = new Date();
            d.setDate(d.getDate() + Number(form.days || 1));
            return d.toISOString().slice(0, 10);
          })(),
          pricePerDay,
        }],
      };
      const res = await createQuotation(payload);
      const created = res.data?.data || res.data;
      setQuotations((prev) => [created, ...prev]);
      setModal(false);
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to create quotation.");
    } finally { setSaving(false); }
  };

  const handleConfirm = async (id) => {
    setConfirming(id);
    try {
      await confirmQuotation(id, { deliveryMode: "pickup", paymentMethod: "cash" });
      setQuotations((prev) => prev.map((q) => (String(q.id) === String(id) ? { ...q, status: "Confirmed" } : q)));
      alert(`✅ Quotation #${id} confirmed! Order and invoice created.`);
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to confirm quotation.");
    } finally { setConfirming(null); }
  };

  const handleStatusChange = async (id, status) => {
    // Optimistic update
    setQuotations((prev) => prev.map((q) => (String(q.id) === String(id) ? { ...q, status } : q)));
    try {
      await updateQuotationStatus(id, status);
    } catch (err) {
      // Revert on failure
      load();
      alert(err?.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDownloadPdf = async (id) => {
    try {
      const res = await downloadQuotationPdf(id);
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url; a.download = `quotation-${id}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("PDF download failed. Please try again.");
    }
  };

  /* ── Filtered list ───────────────────────────────── */
  const filtered = quotations.filter((q) => {
    const name = q.client_name || q.clientName || "";
    const qid = String(q.id || "");
    const matchSearch = name.toLowerCase().includes(search.toLowerCase()) || qid.includes(search);
    const matchFilter = filter === "All" || q.status === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <AdminLayout title="Quotations"><LoadingSpinner text="Loading quotations…" /></AdminLayout>;
  if (error) return <AdminLayout title="Quotations"><ErrorAlert message={error} onRetry={load} /></AdminLayout>;

  return (
    <AdminLayout title="Quotations">

      {/* ── Summary strip ───────────────────────── */}
      <div className="mb-6 flex flex-wrap gap-3">
        {["All", "Draft", "Sent", "Confirmed", "Expired", "Cancelled"].map((s) => {
          const count = s === "All" ? quotations.length : quotations.filter((q) => q.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition
                ${filter === s ? "bg-indigo-600 text-white shadow-md" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
            >
              {s} ({count})
            </button>
          );
        })}
      </div>

      {/* ── Filter + Create ──────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by client name or ID..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
        <button
          onClick={() => setModal(true)}
          className="flex items-center gap-2 h-10 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          <Plus size={16} />
          Create Quotation
        </button>
      </div>

      {/* ── Table ────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-400">QUO ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Client</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Product</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Days</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Subtotal</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Deposit</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((q) => {
                const clientName = q.client_name || q.clientName || "—";
                const product = q.product_name || q.product || "—";
                const days = q.rental_days || q.days || "—";
                const subtotal = Number(q.subtotal || 0);
                const deposit = Number(q.deposit_amount || q.deposit || 0);
                const createdAt = q.created_at
                  ? new Date(q.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                  : q.createdAt || "";
                return (
                  <tr key={q.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-indigo-600">#{q.id}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">{clientName}</p>
                      <p className="text-xs text-slate-400">{createdAt}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 max-w-[160px] truncate">{product}</td>
                    <td className="px-4 py-3.5 text-slate-600">{days}d</td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">₹{subtotal.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-slate-600">₹{deposit.toLocaleString()}</td>
                    <td className="px-4 py-3.5">
                      {q.status === "Confirmed" || q.status === "Cancelled" ? (
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[q.status]}`}>
                          {q.status}
                        </span>
                      ) : (
                        <div className="relative inline-block">
                          <select
                            value={q.status}
                            onChange={(e) => handleStatusChange(q.id, e.target.value)}
                            className={`appearance-none rounded-full px-2.5 py-0.5 pr-6 text-xs font-semibold outline-none cursor-pointer ${STATUS_STYLE[q.status]}`}
                          >
                            {STATUSES.map((s) => <option key={s}>{s}</option>)}
                          </select>
                          <ChevronDown size={10} className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 opacity-60" />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        {!["Confirmed", "Cancelled", "Expired"].includes(q.status) && (
                          <button
                            onClick={() => handleConfirm(q.id)}
                            disabled={confirming === q.id}
                            title="Confirm quotation"
                            className="flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700 transition disabled:opacity-50"
                          >
                            <Check size={12} /> {confirming === q.id ? "…" : "Confirm"}
                          </button>
                        )}
                        {q.status !== "Cancelled" && (
                          <button title="Send to client"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition">
                            <Send size={13} />
                          </button>
                        )}
                        <button onClick={() => handleDownloadPdf(q.id)} title="Download PDF"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:bg-slate-100 transition">
                          <Download size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-400">
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <CreateModal
          products={products}
          onClose={() => setModal(false)}
          onSave={handleCreate}
          saving={saving}
        />
      )}
    </AdminLayout>
  );
}

import { useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  Plus,
  Search,
  FileText,
  Check,
  X,
  ChevronDown,
  Download,
  Send,
} from "lucide-react";

/* ─────────────────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────────────────── */
const PRODUCTS_CATALOG = [
  { id: 1, name: "Canon EOS R6 Mark II",     price: 1200, deposit: 8500  },
  { id: 2, name: "Sony Alpha A7 IV",          price: 1400, deposit: 10000 },
  { id: 3, name: "MacBook Pro 14-inch",       price: 1000, deposit: 10500 },
  { id: 4, name: "Epson PowerLite Projector", price: 900,  deposit: 5000  },
  { id: 5, name: "JBL Professional Speaker",  price: 650,  deposit: 2700  },
  { id: 6, name: "Shure SM58 Microphone",     price: 350,  deposit: 1500  },
  { id: 7, name: "GoPro HERO 12",             price: 600,  deposit: 3000  },
  { id: 8, name: "Portable PA System",        price: 950,  deposit: 4500  },
];

const INITIAL_QUOTATIONS = [
  { id: "QUO-001", clientName: "Ravi Events Pvt Ltd", clientEmail: "ravi@events.com", product: "Portable PA System", days: 3, subtotal: 2850, deposit: 4500, status: "Sent",      createdAt: "Aug 7, 2026" },
  { id: "QUO-002", clientName: "Meera Photography",   clientEmail: "meera@photo.in",  product: "Canon EOS R6 Mark II", days: 5, subtotal: 6000, deposit: 8500, status: "Draft",     createdAt: "Aug 8, 2026" },
  { id: "QUO-003", clientName: "TechConnect Inc.",    clientEmail: "hr@techconnect.io",product: "MacBook Pro 14-inch", days: 7, subtotal: 7000, deposit: 10500,status: "Confirmed",  createdAt: "Aug 5, 2026" },
  { id: "QUO-004", clientName: "Vivek Films",         clientEmail: "vivek@films.net", product: "Sony Alpha A7 IV", days: 2, subtotal: 2800, deposit: 10000,status: "Expired",    createdAt: "Jul 29, 2026" },
  { id: "QUO-005", clientName: "Alpha AV Solutions",  clientEmail: "ops@alphaav.com", product: "Epson PowerLite Projector", days: 4, subtotal: 3600, deposit: 5000, status: "Cancelled", createdAt: "Jul 30, 2026" },
];

const STATUS_STYLE = {
  Draft:     "bg-slate-100 text-slate-600",
  Sent:      "bg-blue-100 text-blue-700",
  Confirmed: "bg-green-100 text-green-700",
  Expired:   "bg-amber-100 text-amber-700",
  Cancelled: "bg-red-100 text-red-700",
};

const STATUSES = ["Draft","Sent","Expired","Cancelled"];

const EMPTY_FORM = {
  clientName: "", clientEmail: "", clientPhone: "",
  productId: "1", days: "1",
};

/* ─────────────────────────────────────────────────────
   CREATE QUOTATION MODAL
───────────────────────────────────────────────────── */
function CreateModal({ onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const selected = PRODUCTS_CATALOG.find((p) => p.id === Number(form.productId)) || PRODUCTS_CATALOG[0];
  const subtotal = selected.price * Number(form.days || 1);
  const total    = subtotal + selected.deposit;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-900">Create Quotation</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Client Name *</label>
            <input name="clientName" value={form.clientName} onChange={handle} placeholder="e.g. Ravi Events Pvt Ltd"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Email</label>
            <input name="clientEmail" type="email" value={form.clientEmail} onChange={handle} placeholder="client@email.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Phone</label>
            <input name="clientPhone" value={form.clientPhone} onChange={handle} placeholder="9876543210"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Product</label>
            <select name="productId" value={form.productId} onChange={handle}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
              {PRODUCTS_CATALOG.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{p.price.toLocaleString()}/day
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-400">Rental Days</label>
            <input name="days" type="number" min="1" value={form.days} onChange={handle}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>

          {/* Summary */}
          <div className="sm:col-span-2 rounded-xl bg-indigo-50 p-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Rental Subtotal</span>
              <span className="font-semibold text-slate-800">₹{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Security Deposit</span>
              <span className="font-semibold text-slate-800">₹{selected.deposit.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-indigo-200 pt-2 font-bold text-indigo-900">
              <span>Total</span>
              <span>₹{total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button
            onClick={() => onSave({ ...form, selected, subtotal, total })}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
          >
            Create Quotation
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
  const [quotations, setQuotations] = useState(INITIAL_QUOTATIONS);
  const [search, setSearch]         = useState("");
  const [filter, setFilter]         = useState("All");
  const [modal, setModal]           = useState(false);

  const filtered = quotations.filter((q) => {
    const matchSearch = q.clientName.toLowerCase().includes(search.toLowerCase()) || q.id.includes(search.toUpperCase());
    const matchFilter = filter === "All" || q.status === filter;
    return matchSearch && matchFilter;
  });

  const handleCreate = (form) => {
    const newQ = {
      id: `QUO-${String(quotations.length + 1).padStart(3, "0")}`,
      clientName: form.clientName,
      clientEmail: form.clientEmail,
      product: form.selected.name,
      days: Number(form.days),
      subtotal: form.subtotal,
      deposit: form.selected.deposit,
      status: "Draft",
      createdAt: "Today",
    };
    setQuotations((prev) => [newQ, ...prev]);
    setModal(false);
  };

  const handleConfirm = (id) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status: "Confirmed" } : q)));
    alert(`✅ Quotation ${id} confirmed! An order and invoice have been created.`);
  };

  const handleStatusChange = (id, status) => {
    setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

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
            placeholder="Search by client name or QUO-ID..."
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
              {filtered.map((q) => (
                <tr key={q.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-indigo-600">{q.id}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-800">{q.clientName}</p>
                    <p className="text-xs text-slate-400">{q.createdAt}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 max-w-[160px] truncate">{q.product}</td>
                  <td className="px-4 py-3.5 text-slate-600">{q.days}d</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-700">₹{q.subtotal.toLocaleString()}</td>
                  <td className="px-4 py-3.5 text-slate-600">₹{q.deposit.toLocaleString()}</td>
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
                      {!["Confirmed","Cancelled","Expired"].includes(q.status) && (
                        <button
                          onClick={() => handleConfirm(q.id)}
                          title="Confirm quotation"
                          className="flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700 transition"
                        >
                          <Check size={12} /> Confirm
                        </button>
                      )}
                      {q.status !== "Cancelled" && (
                        <button
                          title="Send to client"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition"
                        >
                          <Send size={13} />
                        </button>
                      )}
                      <button
                        title="Download PDF"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:bg-slate-100 transition"
                      >
                        <Download size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-400">No quotations found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <CreateModal onClose={() => setModal(false)} onSave={handleCreate} />
      )}
    </AdminLayout>
  );
}

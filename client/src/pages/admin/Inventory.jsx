import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Package,
  Tag,
  Clock,
} from "lucide-react";

import { adminListProducts, adminCreateProduct, adminUpdateProduct, adminDeleteProduct, listRentalPeriods } from "../../services/rentalServise";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";

const CATEGORIES = ["Cameras","Laptops","Projectors","Audio","Tools","Event Equipment"];
const EMPTY_FORM = { name:"", category:"Cameras", price:"", deposit:"", stock:"", description:"", image:"" };

/* ─────────────────────────────────────────────────────
   STATUS BADGE
───────────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const map = {
    Available:   "bg-green-100 text-green-700",
    Rented:      "bg-blue-100 text-blue-700",
    Maintenance: "bg-amber-100 text-amber-700",
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}

/* ─────────────────────────────────────────────────────
   ADD / EDIT MODAL
───────────────────────────────────────────────────── */
function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product || EMPTY_FORM);
  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-900">{product ? "Edit Product" : "Add Product"}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Product Name</label>
            <input name="name" value={form.name} onChange={handle} placeholder="e.g. Canon EOS R6"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Category</label>
            <select name="category" value={form.category} onChange={handle}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Stock</label>
            <input name="stock" type="number" value={form.stock} onChange={handle} placeholder="0"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Price / Day (₹)</label>
            <input name="price" type="number" value={form.price} onChange={handle} placeholder="0"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Security Deposit (₹)</label>
            <input name="deposit" type="number" value={form.deposit} onChange={handle} placeholder="0"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Image URL</label>
            <input name="image" value={form.image} onChange={handle} placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">Description</label>
            <textarea name="description" value={form.description} onChange={handle} rows={2}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
          <button onClick={() => onSave(form)} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Save Product</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────── */
export default function Inventory() {
  const [products,  setProducts]  = useState([]);
  const [periods,   setPeriods]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);
  const [search,    setSearch]    = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [modal,     setModal]     = useState(null);
  const [activeTab, setActiveTab] = useState("products");
  const [saving,    setSaving]    = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [prodRes, perRes] = await Promise.all([adminListProducts(), listRentalPeriods()]);
      setProducts(prodRes.data?.data || prodRes.data || []);
      setPeriods(perRes.data?.data  || perRes.data  || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load inventory.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = products.filter((p) => {
    const matchSearch = (p.name || "").toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter === "All" || p.category === catFilter;
    return matchSearch && matchCat;
  });

  const handleSave = async (form) => {
    setSaving(true);
    try {
      const payload = {
        name: form.name, category: form.category,
        base_price_per_day: Number(form.price),
        deposit_amount: Number(form.deposit),
        stock_qty: Number(form.stock),
        description: form.description,
        image_url: form.image,
      };
      if (modal === "add") {
        const res = await adminCreateProduct(payload);
        setProducts((prev) => [...prev, res.data?.data || res.data]);
      } else {
        const res = await adminUpdateProduct(modal.id, payload);
        const updated = res.data?.data || res.data;
        setProducts((prev) => prev.map((p) => (p.id === modal.id ? updated : p)));
      }
      setModal(null);
    } catch { alert("Failed to save product."); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await adminDeleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch { alert("Failed to delete product."); }
  };

  if (loading) return <AdminLayout title="Inventory"><LoadingSpinner text="Loading inventory…" /></AdminLayout>;
  if (error)   return <AdminLayout title="Inventory"><ErrorAlert message={error} onRetry={load} /></AdminLayout>;

  return (
    <AdminLayout title="Inventory">

      {/* ── Tabs ──────────────────────────────────── */}
      <div className="mb-6 flex gap-2 border-b border-slate-200">
        {[["products", Package, "Products"], ["periods", Clock, "Rental Periods"]].map(([key, Icon, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition
              ${activeTab === key ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════════════════
          TAB: PRODUCTS
      ═══════════════════════════════════════════ */}
      {activeTab === "products" && (
        <>
          {/* Filter bar */}
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option>All</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <button
              onClick={() => setModal("add")}
              className="flex items-center gap-2 h-10 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <Plus size={16} />
              Add Product
            </button>
          </div>

          {/* Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-400">Product</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Category</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Price/Day</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Deposit</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Stock</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image_url || p.image || ""} alt={p.name} className="h-10 w-10 rounded-lg object-cover bg-slate-100" />
                          <span className="font-semibold text-slate-800">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{p.category}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">₹{Number(p.base_price_per_day || p.price || 0).toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">₹{Number(p.deposit_amount || p.deposit || 0).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`font-bold ${(p.stock_qty ?? p.stock ?? 0) === 0 ? "text-red-500" : "text-slate-800"}`}>
                          {p.stock_qty ?? p.stock ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setModal(p)} className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition">
                            <Edit2 size={15} />
                          </button>
                          <button onClick={() => handleDelete(p.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-400">No products found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ═══════════════════════════════════════════
          TAB: RENTAL PERIODS
      ═══════════════════════════════════════════ */}
      {activeTab === "periods" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-2">
              <Tag size={16} className="text-indigo-500" />
              <h2 className="text-sm font-bold text-slate-900">Rental Periods</h2>
            </div>
          </div>
          {periods.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-400">No rental periods configured.</p>
          ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-slate-400">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Days</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Discount</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                  <td className="px-6 py-4 font-semibold text-slate-800">{p.name || p.label}</td>
                  <td className="px-4 py-4 text-slate-500">{p.duration_days || p.days || "—"} days</td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {p.discount_rate ? `${(p.discount_rate * 100).toFixed(0)}% off` : "No discount"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <ProductModal
          product={modal === "add" ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </AdminLayout>
  );
}

import { useState } from "react";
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

/* ─────────────────────────────────────────────────────
   MOCK DATA  (replace with API calls)
───────────────────────────────────────────────────── */
const INITIAL_PRODUCTS = [
  { id: 1, name: "Canon EOS R6 Mark II",    category: "Cameras",        price: 1200, deposit: 8500,  stock: 4, status: "Available", image: "https://images.unsplash.com/photo-1606986628253-8f8b8e4f2b7f?auto=format&fit=crop&w=120&q=80" },
  { id: 2, name: "Sony Alpha A7 IV",        category: "Cameras",        price: 1400, deposit: 10000, stock: 2, status: "Available", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=120&q=80" },
  { id: 3, name: "MacBook Pro 14-inch",     category: "Laptops",        price: 1000, deposit: 10500, stock: 3, status: "Available", image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=120&q=80" },
  { id: 4, name: "Dell XPS 15",             category: "Laptops",        price: 750,  deposit: 7500,  stock: 0, status: "Rented",    image: "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=120&q=80" },
  { id: 5, name: "Epson PowerLite",         category: "Projectors",     price: 900,  deposit: 5000,  stock: 5, status: "Available", image: "https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&w=120&q=80" },
  { id: 6, name: "JBL Professional Speaker",category: "Audio",          price: 650,  deposit: 2700,  stock: 6, status: "Available", image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=120&q=80" },
  { id: 7, name: "Shure SM58 Microphone",   category: "Audio",          price: 350,  deposit: 1500,  stock: 8, status: "Available", image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=120&q=80" },
  { id: 8, name: "DeWalt Professional Drill",category: "Tools",         price: 450,  deposit: 2000,  stock: 0, status: "Maintenance", image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=120&q=80"},
];

const CATEGORIES = ["Cameras","Laptops","Projectors","Audio","Tools","Event Equipment"];
const PERIODS    = [
  { id: 1, name: "Hourly",  unit: "hour",  multiplier: 1   },
  { id: 2, name: "Daily",   unit: "day",   multiplier: 8   },
  { id: 3, name: "Weekly",  unit: "week",  multiplier: 48  },
  { id: 4, name: "Monthly", unit: "month", multiplier: 160 },
];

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
  const [products, setProducts]   = useState(INITIAL_PRODUCTS);
  const [search, setSearch]       = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [modal, setModal]         = useState(null); // null | "add" | product object
  const [activeTab, setActiveTab] = useState("products"); // "products" | "periods"

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter === "All" || p.category === catFilter;
    return matchSearch && matchCat;
  });

  const handleSave = (form) => {
    if (modal === "add") {
      setProducts((prev) => [...prev, { ...form, id: Date.now(), status: "Available" }]);
    } else {
      setProducts((prev) => prev.map((p) => (p.id === modal.id ? { ...modal, ...form } : p)));
    }
    setModal(null);
  };

  const handleDelete = (id) => {
    if (confirm("Delete this product?")) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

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
                          <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover bg-slate-100" />
                          <span className="font-semibold text-slate-800">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{p.category}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">₹{p.price.toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600">₹{p.deposit.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`font-bold ${p.stock === 0 ? "text-red-500" : "text-slate-800"}`}>
                          {p.stock}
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
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-slate-400">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Unit</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-400">Price Multiplier</th>
              </tr>
            </thead>
            <tbody>
              {PERIODS.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                  <td className="px-6 py-4 font-semibold text-slate-800">{p.name}</td>
                  <td className="px-4 py-4 capitalize text-slate-500">per {p.unit}</td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      ×{p.multiplier}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

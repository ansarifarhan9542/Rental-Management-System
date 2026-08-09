import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User, Package, MapPin, CreditCard, Camera, Edit3,
  Save, Plus, Trash2, Lock, Eye, EyeOff, ChevronRight,
  Download, RefreshCw, LogOut,
} from "lucide-react";
import Navbar from "../../components/Home/Navbar";
import Footer from "../../components/Home/Footer";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";
import { useAuth } from "../../context/AuthContext";
import {
  myOrders, downloadInvoice,
  listAddresses, addAddress, deleteAddress,
  getMe, updateProfile, changePassword,
  listPaymentMethods, addPaymentMethod, deletePaymentMethod,
} from "../../services/rentalServise";

const ORDER_STATUS_STYLE = {
  Active:    "bg-green-100 text-green-700",
  Returned:  "bg-slate-100 text-slate-600",
  Overdue:   "bg-red-100 text-red-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Cancelled: "bg-amber-100 text-amber-700",
};

const TABS = [
  { key: "orders",    label: "My Orders",      icon: Package    },
  { key: "addresses", label: "Addresses",       icon: MapPin     },
  { key: "payment",   label: "Payment Methods", icon: CreditCard },
  { key: "account",   label: "Account",         icon: User       },
];

/* ──────────────────────────────────────────────────
   ORDERS TAB
────────────────────────────────────────────────── */
function OrdersTab() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res  = await myOrders();
      const data = res.data?.data || res.data || [];
      setOrders(Array.isArray(data) ? data : data.orders || []);
    } catch {
      setError("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDownload = async (invoiceId) => {
    try {
      const res = await downloadInvoice(invoiceId);
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a   = document.createElement("a");
      a.href = url; a.download = `invoice-${invoiceId}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { alert("Invoice download failed."); }
  };

  if (loading) return <LoadingSpinner text="Loading orders…" />;
  if (error)   return <ErrorAlert message={error} onRetry={load} />;

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <Package size={36} className="mx-auto text-slate-300" />
        <p className="mt-3 font-semibold text-slate-500">No orders yet</p>
        <p className="mt-1 text-sm text-slate-400">Browse our catalog and rent your first product.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((o) => {
        const status = o.status || "Active";
        return (
          <div key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-indigo-600 text-sm">#{o.id}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ORDER_STATUS_STYLE[status] || "bg-slate-100 text-slate-600"}`}>{status}</span>
                </div>
                <p className="mt-1 font-bold text-slate-800">{o.items?.[0]?.product_name || o.product_name || "Rental Order"}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {o.start_date ? new Date(o.start_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : ""}
                  {o.end_date   ? ` → ${new Date(o.end_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}` : ""}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-lg font-extrabold text-slate-900">₹{Number(o.total_amount || 0).toLocaleString()}</p>
                <p className="text-xs text-slate-500">Deposit: ₹{Number(o.deposit_amount || 0).toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Link
                to={`/orders/${o.id}`}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                View Details
              </Link>
              {(status === "Returned" || status === "Confirmed") && o.invoice_id && (
                <button
                  onClick={() => handleDownload(o.invoice_id)}
                  className="flex items-center gap-1.5 rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition"
                >
                  <Download size={12} /> Download Invoice
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ──────────────────────────────────────────────────
   ADDRESSES TAB
────────────────────────────────────────────────── */
function AddressesTab() {
  const [addresses, setAddresses] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [adding,    setAdding]    = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [form, setForm] = useState({ label: "", address: "", city: "", pincode: "", phone: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res  = await listAddresses();
      setAddresses(res.data?.data || res.data || []);
    } catch { /* silently */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.address || !form.city) return;
    setSaving(true);
    try {
      const res = await addAddress(form);
      setAddresses((prev) => [...prev, res.data?.data || res.data]);
      setForm({ label: "", address: "", city: "", pincode: "", phone: "" });
      setAdding(false);
    } catch { alert("Failed to add address."); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this address?")) return;
    try {
      await deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch { alert("Failed to remove address."); }
  };

  if (loading) return <LoadingSpinner text="Loading addresses…" />;

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={() => setAdding(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition">
          <Plus size={15} /> Add Address
        </button>
      </div>

      {addresses.length === 0 && !adding && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <MapPin size={36} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-500">No addresses saved</p>
        </div>
      )}

      <div className="space-y-4">
        {addresses.map((a) => (
          <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-slate-800">{a.label || a.tag || "Address"}</p>
                <p className="text-sm text-slate-500 mt-1">{a.address || a.street}</p>
                <p className="text-sm text-slate-500">{a.city} – {a.pincode || a.zip}</p>
                {a.phone && <p className="text-sm text-slate-500">{a.phone}</p>}
              </div>
              <button onClick={() => handleDelete(a.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {adding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="mb-4 text-lg font-bold text-slate-900">Add Address</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { name: "label",   label: "Label (Home/Office)", span: 2 },
                { name: "address", label: "Street Address",       span: 2 },
                { name: "city",    label: "City",                 span: 1 },
                { name: "pincode", label: "Pincode",              span: 1 },
                { name: "phone",   label: "Phone",                span: 2 },
              ].map(({ name, label, span }) => (
                <div key={name} className={span === 2 ? "sm:col-span-2" : ""}>
                  <label className="mb-1 block text-xs font-semibold text-slate-500">{label}</label>
                  <input name={name} value={form[name]}
                    onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setAdding(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────
   PAYMENT TAB
────────────────────────────────────────────────── */
function PaymentTab() {
  const [methods,  setMethods]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [adding,   setAdding]   = useState(false);
  const [form, setForm] = useState({ type: "card", cardLast4: "", expiryMonth: "", expiryYear: "", upiId: "" });

  useEffect(() => {
    listPaymentMethods()
      .then((res) => setMethods(res.data?.data || res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await deletePaymentMethod(id);
      setMethods((prev) => prev.filter((m) => m.id !== id));
    } catch { alert("Failed to remove."); }
  };

  const handleAdd = async () => {
    try {
      const res = await addPaymentMethod(form);
      setMethods((prev) => [...prev, res.data?.data || res.data]);
      setAdding(false);
    } catch { alert("Failed to add payment method."); }
  };

  if (loading) return <LoadingSpinner text="Loading payment methods…" />;

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button onClick={() => setAdding(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition">
          <Plus size={15} /> Add Payment Method
        </button>
      </div>

      {methods.length === 0 && !adding && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <CreditCard size={36} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-500">No saved payment methods</p>
          <p className="mt-1 text-sm text-slate-400">Add a card or UPI ID to speed up future checkouts.</p>
        </div>
      )}

      <div className="space-y-4">
        {methods.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <CreditCard size={20} className="text-slate-400" />
              <div>
                <p className="font-semibold text-slate-800 capitalize">{m.type || "Card"}</p>
                <p className="text-xs text-slate-500">{m.cardLast4 ? `•••• ${m.cardLast4}` : m.upiId || ""}</p>
              </div>
            </div>
            <button onClick={() => handleDelete(m.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {adding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="mb-4 text-lg font-bold text-slate-900">Add Payment Method</h3>
            <div className="mb-4 flex gap-3">
              {["card", "upi"].map((t) => (
                <button key={t} onClick={() => setForm((f) => ({ ...f, type: t }))}
                  className={`flex-1 rounded-xl border-2 py-2 text-sm font-semibold capitalize ${form.type === t ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200"}`}>
                  {t === "card" ? "💳 Card" : "📱 UPI"}
                </button>
              ))}
            </div>
            {form.type === "card" ? (
              <div className="space-y-3">
                <input placeholder="Last 4 digits" value={form.cardLast4} onChange={(e) => setForm((f) => ({ ...f, cardLast4: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="Exp MM" value={form.expiryMonth} onChange={(e) => setForm((f) => ({ ...f, expiryMonth: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
                  <input placeholder="Exp YY" value={form.expiryYear} onChange={(e) => setForm((f) => ({ ...f, expiryYear: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
              </div>
            ) : (
              <input placeholder="yourname@upi" value={form.upiId} onChange={(e) => setForm((f) => ({ ...f, upiId: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
            )}
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setAdding(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={handleAdd} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────
   ACCOUNT TAB
────────────────────────────────────────────────── */
function AccountTab() {
  const { user: authUser, logout } = useAuth();
  const navigate = useNavigate();

  const [editing,  setEditing]  = useState(false);
  const [showPwd,  setShowPwd]  = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [pwdSaving,setPwdSaving]= useState(false);
  const [profile,  setProfile]  = useState({
    name:  authUser?.name  || "",
    phone: authUser?.phone || "",
    email: authUser?.email || "",
  });
  const [passwords, setPasswords] = useState({ current: "", newPwd: "", confirm: "" });
  const [msg, setMsg] = useState("");

  const handleSaveProfile = async () => {
    setSaving(true); setMsg("");
    try {
      await updateProfile({ name: profile.name, phone: profile.phone });
      setMsg("Profile updated successfully!");
      setEditing(false);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Update failed.");
    } finally { setSaving(false); }
  };

  const handleChangePassword = async () => {
    if (passwords.newPwd !== passwords.confirm) { setMsg("Passwords do not match."); return; }
    setPwdSaving(true); setMsg("");
    try {
      await changePassword({ currentPassword: passwords.current, newPassword: passwords.newPwd });
      setMsg("Password changed successfully!");
      setPasswords({ current: "", newPwd: "", confirm: "" });
    } catch (err) {
      setMsg(err?.response?.data?.message || "Password change failed.");
    } finally { setPwdSaving(false); }
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-medium ${msg.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
          {msg}
        </div>
      )}

      {/* Profile card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-5 mb-6">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-extrabold text-indigo-700">
              {profile.name.charAt(0) || "U"}
            </div>
            <button className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-white shadow">
              <Camera size={13} />
            </button>
          </div>
          <div>
            <p className="text-xl font-extrabold text-slate-900">{profile.name}</p>
            <p className="text-sm text-slate-500">{profile.email}</p>
          </div>
          <button
            onClick={() => setEditing((v) => !v)}
            className="ml-auto rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 flex items-center gap-2"
          >
            <Edit3 size={14} /> Edit
          </button>
        </div>

        {editing ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-500">Full Name</label>
              <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Phone</label>
              <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-500">Email</label>
              <input value={profile.email} disabled
                className="w-full rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed" />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button onClick={handleSaveProfile} disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition disabled:opacity-60">
                <Save size={15} /> {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            {[["Name", profile.name], ["Phone", profile.phone || "–"], ["Email", profile.email]].map(([k, v]) => (
              <div key={k}>
                <p className="text-xs font-semibold text-slate-400">{k}</p>
                <p className="mt-0.5 font-medium text-slate-700">{v}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Change password */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
          <Lock size={15} /> Change Password
        </h3>
        <div className="grid gap-4">
          {[
            { key: "current", label: "Current Password" },
            { key: "newPwd",  label: "New Password"     },
            { key: "confirm", label: "Confirm Password"  },
          ].map(({ key, label }) => (
            <div key={key} className="relative">
              <label className="mb-1 block text-xs font-semibold text-slate-500">{label}</label>
              <input
                type={showPwd ? "text" : "password"}
                value={passwords[key]}
                onChange={(e) => setPasswords((p) => ({ ...p, [key]: e.target.value }))}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
              />
              <button onClick={() => setShowPwd((v) => !v)} className="absolute right-3 top-8 text-slate-400">
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          ))}
          <div className="flex justify-end">
            <button onClick={handleChangePassword} disabled={pwdSaving}
              className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-900 transition disabled:opacity-60">
              {pwdSaving ? "Updating…" : "Update Password"}
            </button>
          </div>
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={() => { logout(); navigate("/"); }}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
      >
        <LogOut size={15} /> Logout
      </button>
    </div>
  );
}

/* ──────────────────────────────────────────────────
   MAIN PAGE
────────────────────────────────────────────────── */
export default function Profile() {
  const [activeTab, setActiveTab] = useState("orders");

  const TAB_COMPONENTS = {
    orders:    <OrdersTab />,
    addresses: <AddressesTab />,
    payment:   <PaymentTab />,
    account:   <AccountTab />,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-extrabold text-slate-900">My Account</h1>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Sidebar */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <nav className="space-y-1">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition
                    ${activeTab === key ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                >
                  <div className="flex items-center gap-3"><Icon size={16} />{label}</div>
                  <ChevronRight size={14} className="opacity-60" />
                </button>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <div className="lg:col-span-3">
            {TAB_COMPONENTS[activeTab]}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
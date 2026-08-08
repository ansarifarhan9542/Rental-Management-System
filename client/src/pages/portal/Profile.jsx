import { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Package,
  MapPin,
  CreditCard,
  Camera,
  Edit3,
  Save,
  Plus,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  ChevronRight,
} from "lucide-react";
import Navbar from "../../components/Home/Navbar";
import Footer from "../../components/Home/Footer";

/* ─────────────────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────────────────── */
const MOCK_ORDERS = [
  { id: "ORD-1042", product: "Canon EOS R6 Mark II",  period: "5 Days",  startDate: "Aug 01",  endDate: "Aug 06",  total: "₹14,500", deposit: "₹8,500",  status: "Active"    },
  { id: "ORD-1031", product: "JBL Professional Speaker",period: "3 Days",  startDate: "Jul 20",  endDate: "Jul 23",  total: "₹6,450",  deposit: "₹2,700",  status: "Returned"  },
  { id: "ORD-1017", product: "MacBook Pro 14\"",       period: "1 Week",  startDate: "Jul 10",  endDate: "Jul 17",  total: "₹17,500", deposit: "₹10,500", status: "Returned"  },
  { id: "ORD-1008", product: "GoPro HERO 12",          period: "1 Day",   startDate: "Jun 30",  endDate: "Jul 01",  total: "₹3,600",  deposit: "₹3,000",  status: "Overdue"   },
];

const MOCK_ADDRESSES = [
  { id: 1, label: "Home",   address: "42 Park Street, Koramangala",    city: "Bengaluru", pincode: "560034", phone: "9876543210" },
  { id: 2, label: "Office", address: "Level 4, Prestige Tower, MG Rd", city: "Bengaluru", pincode: "560001", phone: "9876543210" },
];

const ORDER_STATUS_STYLE = {
  Active:   "bg-green-100 text-green-700",
  Returned: "bg-slate-100 text-slate-600",
  Overdue:  "bg-red-100 text-red-700",
};

const TABS = [
  { key: "orders",   label: "My Orders",       icon: Package     },
  { key: "addresses",label: "Addresses",        icon: MapPin      },
  { key: "payment",  label: "Payment Methods",  icon: CreditCard  },
  { key: "account",  label: "Account",          icon: User        },
];

/* ─────────────────────────────────────────────────────
   ORDERS TAB
───────────────────────────────────────────────────── */
function OrdersTab() {
  return (
    <div className="space-y-4">
      {MOCK_ORDERS.map((o) => (
        <div key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-indigo-600 text-sm">{o.id}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ORDER_STATUS_STYLE[o.status]}`}>{o.status}</span>
              </div>
              <p className="mt-1 font-bold text-slate-800">{o.product}</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {o.period} · {o.startDate} → {o.endDate}
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="text-lg font-extrabold text-slate-900">{o.total}</p>
              <p className="text-xs text-slate-500">Deposit: {o.deposit}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              View Details
            </button>
            {o.status === "Returned" && (
              <button className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition">
                Download Invoice
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   ADDRESSES TAB
───────────────────────────────────────────────────── */
function AddressesTab() {
  const [addresses, setAddresses] = useState(MOCK_ADDRESSES);
  const [adding, setAdding]       = useState(false);
  const [form, setForm]           = useState({ label:"", address:"", city:"", pincode:"", phone:"" });

  const save = () => {
    if (!form.address || !form.city) return;
    setAddresses((a) => [...a, { ...form, id: Date.now() }]);
    setForm({ label:"", address:"", city:"", pincode:"", phone:"" });
    setAdding(false);
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          <Plus size={15} /> Add Address
        </button>
      </div>

      <div className="space-y-4">
        {addresses.map((a) => (
          <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-slate-800">{a.label || "Address"}</p>
                <p className="text-sm text-slate-500 mt-1">{a.address}</p>
                <p className="text-sm text-slate-500">{a.city} – {a.pincode}</p>
                <p className="text-sm text-slate-500">{a.phone}</p>
              </div>
              <button
                onClick={() => setAddresses((prev) => prev.filter((x) => x.id !== a.id))}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition"
              >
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
                  <input name={name} value={form[name]} onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end gap-3">
              <button onClick={() => setAdding(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={save} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   PAYMENT TAB
───────────────────────────────────────────────────── */
function PaymentTab() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <CreditCard size={36} className="mx-auto text-slate-300" />
      <p className="mt-3 font-semibold text-slate-500">No saved payment methods</p>
      <p className="mt-1 text-sm text-slate-400">Add a card or UPI ID to speed up future checkouts.</p>
      <button className="mt-5 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition">
        + Add Payment Method
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   ACCOUNT TAB
───────────────────────────────────────────────────── */
function AccountTab() {
  const [editing, setEditing]      = useState(false);
  const [showPwd, setShowPwd]      = useState(false);
  const [profile, setProfile]      = useState({ name: "Aman Ranjan", phone: "9876543210", email: "aman@example.com" });
  const [passwords, setPasswords]  = useState({ current: "", newPwd: "", confirm: "" });

  return (
    <div className="space-y-6">
      {/* Profile card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-5 mb-6">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-2xl font-extrabold text-indigo-700">
              {profile.name.charAt(0)}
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
            onClick={() => setEditing((e) => !e)}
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
              <input value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button onClick={() => setEditing(false)} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition">
                <Save size={15} /> Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            {[["Name", profile.name], ["Phone", profile.phone], ["Email", profile.email]].map(([k, v]) => (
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
            <button className="rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-900 transition">
              Update Password
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────────────── */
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

          {/* ── Sidebar ─────────────────────── */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <nav className="space-y-1">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition
                    ${activeTab === key ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} />
                    {label}
                  </div>
                  <ChevronRight size={14} className="opacity-60" />
                </button>
              ))}
            </nav>
          </aside>

          {/* ── Content ─────────────────────── */}
          <div className="lg:col-span-3">
            {TAB_COMPONENTS[activeTab]}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
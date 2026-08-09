import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  Settings, Shield, Clock, DollarSign, Percent, Save, RefreshCw,
  AlertTriangle, CheckCircle,
} from "lucide-react";
import { getDashboard } from "../../services/rentalServise";
import api from "../../services/api";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";

// Fetch org settings
const getOrgSettings   = ()       => api.get("/admin/settings");
const updateOrgSettings= (data)   => api.put("/admin/settings", data);
const listLateFeeRules = ()       => api.get("/admin/late-fee-rules");
const createLateFeeRule= (data)   => api.post("/admin/late-fee-rules", data);
const listPricelists   = ()       => api.get("/catalog/pricelists");
const createPricelist  = (data)   => api.post("/catalog/pricelists", data);

function FieldGroup({ label, hint, children }) {
  return (
    <div className="grid gap-1.5">
      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      {children}
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function Toast({ msg, type = "success" }) {
  if (!msg) return null;
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-5 py-3.5 shadow-xl text-sm font-semibold transition-all
      ${type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}>
      {type === "success" ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
      {msg}
    </div>
  );
}

/* ─── ORG SETTINGS SECTION ─────────────────────── */
function OrgSettingsCard() {
  const [form, setForm] = useState({
    defaultGracePeriodMinutes: 60,
    defaultDepositType: "fixed",
    defaultDepositValue: 0,
    defaultLateFeeRate: 0,
    defaultLateFeeUnit: "day",
    defaultLateFeeMaxCap: "",
  });
  const [loading, setLoading]   = useState(true);
  const [saving,  setSaving]    = useState(false);
  const [error,   setError]     = useState(null);
  const [toast,   setToast]     = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await getOrgSettings();
      const d   = res.data?.data || res.data;
      if (d) {
        setForm({
          defaultGracePeriodMinutes: d.default_grace_period_minutes ?? 60,
          defaultDepositType:        d.default_deposit_type ?? "fixed",
          defaultDepositValue:       d.default_deposit_value ?? 0,
          defaultLateFeeRate:        d.default_late_fee_rate ?? 0,
          defaultLateFeeUnit:        d.default_late_fee_unit ?? "day",
          defaultLateFeeMaxCap:      d.default_late_fee_max_cap ?? "",
        });
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load settings.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handle = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOrgSettings(form);
      setToast("Settings saved successfully!");
      setTimeout(() => setToast(""), 3000);
    } catch (err) {
      setToast(err?.response?.data?.message || "Failed to save settings.");
      setTimeout(() => setToast(""), 4000);
    } finally { setSaving(false); }
  };

  if (loading) return <LoadingSpinner text="Loading settings…" />;
  if (error)   return <ErrorAlert message={error} onRetry={load} />;

  return (
    <form onSubmit={handleSave}>
      <Toast msg={toast} type={toast.includes("Failed") ? "error" : "success"} />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Grace Period */}
        <FieldGroup label="Grace Period (minutes)" hint="Time after due date before late fee starts">
          <div className="relative">
            <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="defaultGracePeriodMinutes"
              type="number" min={0} value={form.defaultGracePeriodMinutes} onChange={handle}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </FieldGroup>

        {/* Deposit Type */}
        <FieldGroup label="Default Deposit Type" hint="Fixed amount or % of rental price">
          <select name="defaultDepositType" value={form.defaultDepositType} onChange={handle}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
            <option value="fixed">Fixed Amount (₹)</option>
            <option value="percentage">Percentage (%)</option>
          </select>
        </FieldGroup>

        {/* Deposit Value */}
        <FieldGroup
          label={form.defaultDepositType === "percentage" ? "Default Deposit (%)" : "Default Deposit (₹)"}
          hint="Applied when no product-specific deposit is set"
        >
          <div className="relative">
            {form.defaultDepositType === "percentage"
              ? <Percent size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              : <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            }
            <input
              name="defaultDepositValue"
              type="number" min={0} step="0.01" value={form.defaultDepositValue} onChange={handle}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </FieldGroup>

        {/* Late Fee Rate */}
        <FieldGroup label="Late Fee Rate (₹)" hint="Amount charged per unit of time">
          <div className="relative">
            <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="defaultLateFeeRate"
              type="number" min={0} step="0.01" value={form.defaultLateFeeRate} onChange={handle}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </FieldGroup>

        {/* Late Fee Unit */}
        <FieldGroup label="Late Fee Unit" hint="How often the late fee is charged">
          <select name="defaultLateFeeUnit" value={form.defaultLateFeeUnit} onChange={handle}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
            <option value="hour">Per Hour</option>
            <option value="day">Per Day</option>
            <option value="week">Per Week</option>
          </select>
        </FieldGroup>

        {/* Max Cap */}
        <FieldGroup label="Max Late Fee Cap (₹)" hint="Leave blank for no cap">
          <div className="relative">
            <DollarSign size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="defaultLateFeeMaxCap"
              type="number" min={0} step="0.01" value={form.defaultLateFeeMaxCap} onChange={handle}
              placeholder="No cap"
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </FieldGroup>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit" disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition disabled:opacity-60"
        >
          {saving ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
          {saving ? "Saving…" : "Save Settings"}
        </button>
      </div>
    </form>
  );
}

/* ─── PRICELIST SECTION ─────────────────────────── */
function PricelistCard() {
  const [pricelists, setPricelists] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showAdd,  setShowAdd]      = useState(false);
  const [form, setForm]             = useState({ name: "", type: "standard", validFrom: "", validTo: "" });
  const [saving, setSaving]         = useState(false);
  const [toast, setToast]           = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await listPricelists();
      const data = res.data?.data || res.data || [];
      setPricelists(Array.isArray(data) ? data : []);
    } catch { setPricelists([]); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createPricelist(form);
      setToast("Pricelist created!");
      setTimeout(() => setToast(""), 3000);
      setShowAdd(false);
      setForm({ name: "", type: "standard", validFrom: "", validTo: "" });
      load();
    } catch (err) {
      setToast(err?.response?.data?.message || "Failed to create pricelist.");
      setTimeout(() => setToast(""), 4000);
    } finally { setSaving(false); }
  };

  return (
    <div>
      <Toast msg={toast} type={toast.includes("Failed") ? "error" : "success"} />
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">Manage pricing lists for different customer segments or time periods.</p>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          + New Pricelist
        </button>
      </div>

      {loading ? <LoadingSpinner text="Loading pricelists…" /> : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {["Name", "Type", "Valid From", "Valid To", "Status"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pricelists.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-400">No pricelists yet</td></tr>
              ) : pricelists.map((p) => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{p.name}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.type === "standard" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>
                      {p.type}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{p.valid_from ? new Date(p.valid_from).toLocaleDateString("en-IN") : "—"}</td>
                  <td className="px-5 py-3.5 text-slate-600">{p.valid_to   ? new Date(p.valid_to).toLocaleDateString("en-IN")   : "—"}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.is_active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                      {p.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Pricelist Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="font-bold text-slate-900">New Pricelist</h3>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Pricelist Name *</label>
                <input name="name" required value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Summer Special, Standard"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Type</label>
                <select value={form.type} onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300">
                  <option value="standard">Standard</option>
                  <option value="promotional">Promotional</option>
                  <option value="seasonal">Seasonal</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Valid From</label>
                  <input type="date" value={form.validFrom} onChange={(e) => setForm(f => ({ ...f, validFrom: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Valid To</label>
                  <input type="date" value={form.validTo} min={form.validFrom} onChange={(e) => setForm(f => ({ ...f, validTo: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
                  {saving ? "Creating…" : "Create Pricelist"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── MAIN PAGE ─────────────────────────────────── */
const TABS = [
  { key: "general",   label: "General Settings",   icon: Settings  },
  { key: "pricelists",label: "Pricelists",          icon: DollarSign},
  { key: "deposits",  label: "Deposits & Fees",     icon: Shield    },
];

export default function AdminSettings() {
  const [tab, setTab] = useState("general");

  return (
    <AdminLayout title="Organization Settings">
      {/* Tab Bar */}
      <div className="mb-6 flex gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition
              ${tab === key ? "bg-indigo-600 text-white shadow" : "text-slate-600 hover:bg-slate-50"}`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {tab === "general" && (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">Rental Configuration</h2>
              <p className="mt-1 text-sm text-slate-500">
                These settings apply as defaults organization-wide. Product-level overrides take precedence.
              </p>
            </div>
            <OrgSettingsCard />
          </>
        )}

        {tab === "pricelists" && (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">Pricelists</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create and manage multiple pricelists. One default pricelist applies to all products.
                Promotional/seasonal lists can override prices for specific time periods.
              </p>
            </div>
            <PricelistCard />
          </>
        )}

        {tab === "deposits" && (
          <>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">Deposits & Late Fees</h2>
              <p className="mt-1 text-sm text-slate-500">
                Configure the default security deposit collection and late return penalty rules.
                These are also configurable under General Settings.
              </p>
            </div>
            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-700">
              <p className="font-semibold">How it works:</p>
              <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
                <li>Security deposit is collected at checkout alongside the rental fee.</li>
                <li>If returned on time, the full deposit is refunded to the customer.</li>
                <li>If returned late, late fees are calculated and deducted from the deposit.</li>
                <li>The remaining amount (deposit − late fees) is refunded to the customer.</li>
                <li>A configurable grace period prevents penalties for slight delays.</li>
                <li>A maximum cap prevents runaway penalties on long overdue rentals.</li>
              </ul>
            </div>
            <div className="mt-6">
              <OrgSettingsCard />
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

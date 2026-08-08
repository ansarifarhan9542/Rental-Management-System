import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Check,
  MapPin,
  CreditCard,
  ClipboardCheck,
  Shield,
  Download,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import Navbar from "../../components/Home/Navbar";
import Footer from "../../components/Home/Footer";

/* ─────────────────────────────────────────────────────
   STEP PROGRESS BAR
───────────────────────────────────────────────────── */
const STEPS = [
  { label: "Delivery",    icon: MapPin         },
  { label: "Payment",     icon: CreditCard     },
  { label: "Confirmation",icon: ClipboardCheck },
];

function StepBar({ current }) {
  return (
    <div className="flex items-center gap-0 mb-10">
      {STEPS.map((s, i) => {
        const done   = i < current;
        const active = i === current;
        return (
          <div key={s.label} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition
                ${done   ? "border-indigo-600 bg-indigo-600 text-white"
                : active ? "border-indigo-600 text-indigo-600 bg-white"
                         : "border-slate-200 text-slate-400 bg-white"}`}>
                {done ? <Check size={17} /> : <s.icon size={17} />}
              </div>
              <span className={`text-xs font-semibold ${active ? "text-indigo-700" : done ? "text-indigo-500" : "text-slate-400"}`}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-1 mb-5 transition ${i < current ? "bg-indigo-600" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────────────────
   MAIN CHECKOUT
───────────────────────────────────────────────────── */
export default function Checkout() {
  const navigate = useNavigate();
  const [step, setStep]     = useState(0);
  const [placed, setPlaced] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    setCartItems(JSON.parse(localStorage.getItem("rentify_cart") || "[]"));
  }, []);

  /* ── Form state ───────────────────────────── */
  const [delivery, setDelivery] = useState({
    mode: "pickup", // "pickup" | "delivery"
    name: "", phone: "", address: "", city: "", pincode: "",
  });

  const [payment, setPayment] = useState({
    method: "card", // "card" | "upi" | "cash"
    cardNumber: "", expiry: "", cvv: "", cardName: "",
    upiId: "",
  });

  /* ── Calculations ─────────────────────────── */
  const subtotal = cartItems.reduce((s, i) => s + i.rentalPrice * (i.qty || 1), 0);
  const deposit  = cartItems.reduce((s, i) => s + i.deposit * (i.qty || 1), 0);
  const total    = subtotal + deposit;

  /* ── Handlers ─────────────────────────────── */
  const handleDeliveryChange = (e) => {
    const { name, value } = e.target;
    setDelivery((d) => ({ ...d, [name]: value }));
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setPayment((p) => ({ ...p, [name]: value }));
  };

  const handlePlaceOrder = () => {
    setPlaced(true);
    localStorage.removeItem("rentify_cart");
  };

  /* ── SUCCESS STATE ────────────────────────── */
  if (placed) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <div className="flex flex-1 items-center justify-center px-6 py-20">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <Check size={36} className="text-green-600" />
            </div>
            <h2 className="mt-6 text-2xl font-extrabold text-slate-900">Order Confirmed!</h2>
            <p className="mt-2 text-slate-500">
              Your rental has been confirmed. You'll receive a confirmation email shortly.
            </p>
            <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-left space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Rental Subtotal</span>
                <span className="font-semibold">₹{subtotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Security Deposit</span>
                <span className="font-semibold">₹{deposit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold text-slate-900">
                <span>Total Charged</span>
                <span className="text-indigo-700">₹{total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3">
              <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white hover:bg-indigo-700">
                <Download size={16} /> Download Invoice
              </button>
              <Link to="/" className="rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 text-center">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-3">
          <Link to="/cart" className="text-slate-500 hover:text-indigo-600">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900">Checkout</h1>
        </div>

        <StepBar current={step} />

        <div className="grid gap-8 lg:grid-cols-3">

          {/* ── FORM AREA ────────────────────── */}
          <div className="lg:col-span-2">

            {/* ═════════════════════════════════
                STEP 0 — DELIVERY
            ═════════════════════════════════ */}
            {step === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-bold text-slate-900">Delivery Options</h2>

                <div className="mb-6 grid grid-cols-2 gap-3">
                  {[
                    { value: "pickup",   label: "Store Pickup",   desc: "Collect from our store" },
                    { value: "delivery", label: "Home Delivery",  desc: "Delivered to your address" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setDelivery((d) => ({ ...d, mode: opt.value }))}
                      className={`rounded-xl border-2 p-4 text-left transition
                        ${delivery.mode === opt.value ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-slate-300"}`}
                    >
                      <p className="font-bold text-slate-800">{opt.label}</p>
                      <p className="text-xs text-slate-500">{opt.desc}</p>
                    </button>
                  ))}
                </div>

                {delivery.mode === "delivery" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { name: "name",    label: "Full Name",       placeholder: "Your name",          span: 2 },
                      { name: "phone",   label: "Phone",            placeholder: "10-digit number",    span: 2 },
                      { name: "address", label: "Street Address",   placeholder: "House/flat, street", span: 2 },
                      { name: "city",    label: "City",             placeholder: "e.g. Mumbai",        span: 1 },
                      { name: "pincode", label: "Pincode",          placeholder: "6-digit pincode",    span: 1 },
                    ].map(({ name, label, placeholder, span }) => (
                      <div key={name} className={span === 2 ? "sm:col-span-2" : ""}>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</label>
                        <input
                          name={name}
                          value={delivery[name]}
                          onChange={handleDeliveryChange}
                          placeholder={placeholder}
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {delivery.mode === "pickup" && (
                  <div className="rounded-xl bg-blue-50 border border-blue-200 px-5 py-4">
                    <p className="font-semibold text-blue-800">📍 Store Address</p>
                    <p className="mt-1 text-sm text-blue-600">
                      Rentify Store, 101 MG Road, Bengaluru – 560001<br />
                      Open: Mon–Sat, 9 AM – 7 PM
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setStep(1)}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white hover:bg-indigo-700 transition"
                >
                  Continue to Payment <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* ═════════════════════════════════
                STEP 1 — PAYMENT
            ═════════════════════════════════ */}
            {step === 1 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-bold text-slate-900">Payment Information</h2>

                <div className="mb-6 flex gap-3">
                  {[
                    { value: "card", label: "💳 Card"    },
                    { value: "upi",  label: "📱 UPI"     },
                    { value: "cash", label: "💵 Cash"    },
                  ].map((m) => (
                    <button
                      key={m.value}
                      onClick={() => setPayment((p) => ({ ...p, method: m.value }))}
                      className={`flex-1 rounded-xl border-2 py-2.5 text-sm font-semibold transition
                        ${payment.method === m.value ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600"}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {payment.method === "card" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { name: "cardName",   label: "Name on Card",   placeholder: "As on card",       span: 2 },
                      { name: "cardNumber", label: "Card Number",    placeholder: "1234 5678 9012 3456", span: 2 },
                      { name: "expiry",     label: "Expiry Date",    placeholder: "MM/YY",             span: 1 },
                      { name: "cvv",        label: "CVV",            placeholder: "3-digit CVV",       span: 1 },
                    ].map(({ name, label, placeholder, span }) => (
                      <div key={name} className={span === 2 ? "sm:col-span-2" : ""}>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</label>
                        <input
                          name={name}
                          value={payment[name]}
                          onChange={handlePaymentChange}
                          placeholder={placeholder}
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-300"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {payment.method === "upi" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">UPI ID</label>
                    <input
                      name="upiId"
                      value={payment.upiId}
                      onChange={handlePaymentChange}
                      placeholder="yourname@upi"
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
                    />
                  </div>
                )}

                {payment.method === "cash" && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
                    <p className="font-semibold text-amber-800">Pay at Store</p>
                    <p className="mt-1 text-sm text-amber-600">
                      Please bring ₹{total.toLocaleString(undefined, { maximumFractionDigits: 0 })} in cash to the store at the time of pickup.
                    </p>
                  </div>
                )}

                <div className="mt-6 flex gap-3">
                  <button onClick={() => setStep(0)} className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button
                    onClick={() => setStep(2)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition"
                  >
                    Review Order <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* ═════════════════════════════════
                STEP 2 — CONFIRMATION
            ═════════════════════════════════ */}
            {step === 2 && (
              <div className="space-y-4">
                {/* Order items */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="mb-4 text-lg font-bold text-slate-900">Order Review</h2>
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <img src={item.image} alt={item.name} className="h-14 w-14 rounded-xl object-cover bg-slate-100" />
                        <div className="flex-1">
                          <p className="font-semibold text-slate-800">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.period?.label} · Qty {item.qty || 1}</p>
                        </div>
                        <p className="font-bold text-slate-800">
                          ₹{(item.rentalPrice * (item.qty || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery summary */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-sm">
                  <p className="font-bold text-slate-800 mb-2">Delivery: <span className="text-indigo-600">{delivery.mode === "pickup" ? "Store Pickup" : "Home Delivery"}</span></p>
                  {delivery.mode === "delivery" && delivery.address && (
                    <p className="text-slate-500">{delivery.name} · {delivery.address}, {delivery.city} – {delivery.pincode}</p>
                  )}
                </div>

                {/* Deposit notice */}
                <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                  <Shield size={18} className="mt-0.5 shrink-0 text-green-600" />
                  <p className="text-sm text-green-700">
                    A security deposit of <span className="font-bold">₹{deposit.toLocaleString()}</span> will be collected now and fully refunded upon on-time return.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white hover:bg-green-700 shadow-lg shadow-green-200 transition"
                  >
                    <Check size={16} /> Place Order — ₹{total.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── ORDER SUMMARY (sticky) ─────────── */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
            <h2 className="mb-4 text-sm font-bold uppercase text-slate-500">Order Summary</h2>
            <div className="space-y-2 text-sm">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-slate-600">
                  <span className="truncate mr-2">{item.name} ×{item.qty || 1}</span>
                  <span className="font-semibold">₹{(item.rentalPrice * (item.qty || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                </div>
              ))}
              <div className="flex justify-between text-slate-500 border-t border-slate-100 pt-2">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-700">₹{subtotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Security Deposit</span>
                <span className="font-semibold text-slate-700">₹{deposit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-indigo-700">
                <span>Total</span>
                <span>₹{total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
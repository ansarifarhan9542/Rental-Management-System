import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Shield,
  Package,
} from "lucide-react";
import Navbar from "../../components/Home/Navbar";
import Footer from "../../components/Home/Footer";

export default function Cart() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);

  /* ── Load from localStorage ─────────────────── */
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("rentify_cart") || "[]");
    setItems(stored);
  }, []);

  const save = (updated) => {
    setItems(updated);
    localStorage.setItem("rentify_cart", JSON.stringify(updated));
  };

  const removeItem = (id) => save(items.filter((i) => i.id !== id));

  const changeQty = (id, delta) => {
    save(
      items.map((i) =>
        i.id === id ? { ...i, qty: Math.max(1, (i.qty || 1) + delta) } : i
      )
    );
  };

  /* ── Calculations ───────────────────────────── */
  const subtotal = items.reduce((s, i) => s + i.rentalPrice * (i.qty || 1), 0);
  const deposit  = items.reduce((s, i) => s + i.deposit * (i.qty || 1), 0);
  const total    = subtotal + deposit;

  /* ── Empty state ────────────────────────────── */
  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Navbar />
        <div className="flex flex-1 items-center justify-center px-6 py-20 text-center">
          <div>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
              <ShoppingCart size={36} className="text-slate-400" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-slate-800">Your cart is empty</h2>
            <p className="mt-2 text-slate-500">Browse our catalog and add products to rent.</p>
            <Link
              to="/catalog"
              className="mt-6 inline-block rounded-xl bg-indigo-600 px-8 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition"
            >
              Browse Products
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-extrabold text-slate-900">
          Your Cart <span className="text-base font-semibold text-slate-400">({items.length} item{items.length > 1 ? "s" : ""})</span>
        </h1>

        <div className="grid gap-8 lg:grid-cols-3">

          {/* ── Cart Items ─────────────────────── */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const qty = item.qty || 1;
              return (
                <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex gap-5">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-slate-900">{item.name}</h3>
                          <p className="text-xs text-slate-500">
                            {item.period?.label} rental
                            {item.startDate && ` · Starts ${new Date(item.startDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}`}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        {/* Qty */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => changeQty(item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="w-6 text-center text-sm font-bold">{qty}</span>
                          <button
                            onClick={() => changeQty(item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="text-lg font-extrabold text-slate-900">
                            ₹{(item.rentalPrice * qty).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </p>
                          <p className="text-xs text-slate-400">
                            + ₹{(item.deposit * qty).toLocaleString()} deposit
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <Link to="/catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline">
              + Add more products
            </Link>
          </div>

          {/* ── Order Summary ──────────────────── */}
          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-bold text-slate-900">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Rental Subtotal</span>
                <span className="font-semibold text-slate-800">₹{subtotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Security Deposit</span>
                <span className="font-semibold text-slate-800">₹{deposit.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
                <span>Total Due Now</span>
                <span className="text-indigo-700">₹{total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-green-50 px-3 py-2.5">
              <Shield size={14} className="mt-0.5 shrink-0 text-green-600" />
              <p className="text-xs text-green-700">
                Deposit of ₹{deposit.toLocaleString()} is fully refundable on time return.
              </p>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
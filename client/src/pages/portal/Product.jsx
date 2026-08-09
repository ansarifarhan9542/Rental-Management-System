import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Star, Shield, Calendar, ChevronLeft,
  ShoppingCart, Check, Package, Clock,
} from "lucide-react";
import Navbar from "../../components/Home/Navbar";
import Footer from "../../components/Home/Footer";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";
import { getProduct, listRentalPeriods } from "../../services/rentalServise";

/* Default periods if API doesn't return them */
const DEFAULT_PERIODS = [
  { id: 1, label: "1 Day",   days: 1,  discount: 0    },
  { id: 2, label: "3 Days",  days: 3,  discount: 0.05 },
  { id: 3, label: "1 Week",  days: 7,  discount: 0.10 },
  { id: 4, label: "2 Weeks", days: 14, discount: 0.15 },
  { id: 5, label: "1 Month", days: 30, discount: 0.20 },
];

export default function Product() {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [product,  setProduct]  = useState(null);
  const [periods,  setPeriods]  = useState(DEFAULT_PERIODS);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [startDate,      setStartDate]      = useState("");
  const [added,          setAdded]          = useState(false);

  /* ── Load product + rental periods from API ─── */
  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [prodRes, periodsRes] = await Promise.allSettled([
          getProduct(id),
          listRentalPeriods(),
        ]);

        if (prodRes.status === "fulfilled") {
          const p = prodRes.value.data?.data || prodRes.value.data;
          setProduct(p);
        } else {
          setError("Product not found.");
        }

        if (periodsRes.status === "fulfilled") {
          const raw = periodsRes.value.data?.data || periodsRes.value.data || [];
          if (Array.isArray(raw) && raw.length > 0) {
            // Map API shape → UI shape
            const mapped = raw.map((rp) => ({
              id:       rp.id,
              label:    rp.name || rp.label,
              days:     rp.duration_days || rp.days || 1,
              discount: rp.discount_rate || rp.discount || 0,
            }));
            setPeriods(mapped);
            setSelectedPeriod(mapped[0]);
          } else {
            setSelectedPeriod(DEFAULT_PERIODS[0]);
          }
        } else {
          setSelectedPeriod(DEFAULT_PERIODS[0]);
        }
      } catch {
        setError("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <div className="flex-1"><LoadingSpinner text="Loading product…" /></div>
      <Footer />
    </div>
  );

  if (error || !product) return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <div className="flex flex-1 items-center justify-center px-6 text-center">
        <div>
          <Package size={48} className="mx-auto mb-4 text-slate-300" />
          <h2 className="text-2xl font-bold text-slate-800">{error || "Product not found"}</h2>
          <Link to="/catalog" className="mt-4 inline-block text-indigo-600 font-semibold hover:underline">
            ← Back to catalog
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );

  /* ── Derived values ────────────────────────────── */
  const pricePerDay  = Number(product.base_price_per_day || product.pricePerDay || product.price || 0);
  const depositAmt   = Number(product.deposit_amount || product.deposit || 0);
  const period       = selectedPeriod || DEFAULT_PERIODS[0];
  const rentalPrice  = pricePerDay * period.days * (1 - (period.discount || 0));
  const today        = new Date().toISOString().split("T")[0];
  const attributes   = product.attributes || product.specs || [];

  const endDate = (() => {
    if (!startDate) return "";
    const d = new Date(startDate);
    d.setDate(d.getDate() + period.days);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  })();

  const handleAddToCart = () => {
    const cart = JSON.parse(localStorage.getItem("rentify_cart") || "[]");
    const item = {
      id:          product.id,
      name:        product.name,
      image:       product.image_url || product.image || "",
      pricePerDay,
      deposit:     depositAmt,
      period,
      rentalPrice,
      startDate,
    };
    const existing = cart.findIndex((c) => String(c.id) === String(product.id));
    if (existing >= 0) cart[existing] = item; else cart.push(item);
    localStorage.setItem("rentify_cart", JSON.stringify(cart));
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link to="/catalog" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600">
          <ChevronLeft size={16} /> Back to Catalog
        </Link>

        <div className="grid gap-12 lg:grid-cols-2">

          {/* ── Image ─────────────────────────────── */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl bg-slate-100 shadow-lg">
              <img
                src={product.image_url || product.image || `https://images.unsplash.com/photo-1606986628253-8f8b8e4f2b7f?auto=format&fit=crop&w=900&q=80`}
                alt={product.name}
                className="h-96 w-full object-cover lg:h-[480px]"
              />
            </div>
            {attributes.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {attributes.map((a) => (
                  <div key={a} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <Check size={14} className="shrink-0 text-indigo-500" />
                    <span className="text-xs font-semibold text-slate-700">{a}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Details + Booking ─────────────────── */}
          <div className="flex flex-col gap-6">
            <div>
              <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                {product.category}
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">{product.name}</h1>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className={i < Math.floor(product.rating || 4.8) ? "fill-yellow-400 text-yellow-400" : "text-slate-200 fill-slate-200"} />
                  ))}
                </div>
                <span className="text-sm font-semibold text-slate-700">{product.rating || "4.8"}</span>
                <span className="text-sm text-slate-400">({product.reviews || product.total_rentals || 0} reviews)</span>
              </div>
              <p className="mt-4 leading-7 text-slate-500">{product.description}</p>
            </div>

            {/* Rental period */}
            <div>
              <label className="mb-3 block text-sm font-bold text-slate-800">Select Rental Period</label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {periods.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPeriod(p)}
                    className={`rounded-xl border-2 px-2 py-3 text-center transition
                      ${selectedPeriod?.id === p.id
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:border-indigo-300"}`}
                  >
                    <p className="text-xs font-bold">{p.label}</p>
                    {p.discount > 0 && (
                      <p className="mt-0.5 text-[10px] font-semibold text-green-600">
                        -{(p.discount * 100).toFixed(0)}% off
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Start date */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                <Calendar size={15} /> Start Date
              </label>
              <input
                type="date" min={today} value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 w-full max-w-xs rounded-xl border border-slate-200 px-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
              />
              {startDate && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock size={12} /> Returns by: <span className="font-semibold text-slate-700">{endDate}</span>
                </p>
              )}
            </div>

            {/* Pricing box */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase text-indigo-400">Rental Price</p>
                  <p className="text-3xl font-extrabold text-indigo-900">
                    ₹{rentalPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-xs text-indigo-400">
                    ₹{pricePerDay.toLocaleString()}/day × {period.days} day{period.days > 1 ? "s" : ""}
                    {period.discount > 0 && ` (${(period.discount * 100).toFixed(0)}% off)`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase text-indigo-400">Security Deposit</p>
                  <p className="text-xl font-bold text-indigo-700">₹{depositAmt.toLocaleString()}</p>
                  <p className="text-xs text-indigo-400">Fully refundable</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2">
                <Shield size={14} className="text-green-600 shrink-0" />
                <p className="text-xs font-medium text-green-700">
                  Full deposit refunded on time return. Late returns incur a daily fee.
                </p>
              </div>
            </div>

            {/* Add to Cart */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleAddToCart}
                disabled={!startDate}
                className={`flex flex-1 items-center justify-center gap-2.5 rounded-xl py-3.5 text-sm font-bold transition
                  ${added
                    ? "bg-green-600 text-white"
                    : startDate
                    ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}
              >
                {added ? <><Check size={18} /> Added to Cart!</> : <><ShoppingCart size={18} /> {startDate ? "Add to Cart" : "Select a start date"}</>}
              </button>
              {added && (
                <button
                  onClick={() => navigate("/cart")}
                  className="flex-1 rounded-xl border-2 border-indigo-600 py-3.5 text-sm font-bold text-indigo-600 hover:bg-indigo-50 transition"
                >
                  View Cart →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
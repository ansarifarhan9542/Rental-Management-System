import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Star,
  Shield,
  Calendar,
  ChevronLeft,
  ShoppingCart,
  Check,
  Package,
  Clock,
} from "lucide-react";
import Navbar from "../../components/Home/Navbar";
import Footer from "../../components/Home/Footer";

/* ─────────────────────────────────────────────────────
   MOCK PRODUCT DATA  (keyed by id)
───────────────────────────────────────────────────── */
const PRODUCTS = {
  1:  { id: 1,  name: "Canon EOS R6 Mark II",     category: "Cameras",        pricePerDay: 1200, deposit: 8500,  rating: 4.9, reviews: 124, image: "https://images.unsplash.com/photo-1606986628253-8f8b8e4f2b7f?auto=format&fit=crop&w=900&q=80", description: "Professional full-frame mirrorless camera with stunning image quality, 40fps burst shooting, and 4K60 video. Perfect for weddings, events, and commercial photography.", attributes: ["40.2MP Full-Frame Sensor","4K 60fps Video","IBIS Stabilisation","Dual Card Slots"] },
  2:  { id: 2,  name: "Sony Alpha A7 IV",          category: "Cameras",        pricePerDay: 1400, deposit: 10000, rating: 4.8, reviews: 98,  image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80", description: "Versatile full-frame camera ideal for photo and video professionals. Exceptional autofocus and 7fps burst.", attributes: ["33MP BSI Full-Frame","7fps Burst","AI AF System","10-bit Video"] },
  3:  { id: 3,  name: "MacBook Pro 14-inch",       category: "Laptops",        pricePerDay: 1000, deposit: 10500, rating: 4.9, reviews: 87,  image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80", description: "Apple M3 Pro chip, Liquid Retina XDR display, and all-day battery for creative and professional workloads.", attributes: ["M3 Pro / M3 Max","Liquid Retina XDR","Up to 22hr Battery","Up to 128GB RAM"] },
  4:  { id: 4,  name: "Dell XPS 15",               category: "Laptops",        pricePerDay: 750,  deposit: 7500,  rating: 4.7, reviews: 64,  image: "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=900&q=80", description: "Premium Windows laptop with OLED display option and 13th Gen Intel Core processors.", attributes: ["Intel Core i9","OLED Display","NVIDIA RTX 4070","32GB DDR5"] },
  5:  { id: 5,  name: "Epson PowerLite Projector", category: "Projectors",     pricePerDay: 900,  deposit: 5000,  rating: 4.8, reviews: 51,  image: "https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&w=900&q=80", description: "Bright 5000-lumen 3LCD projector ideal for presentations, events, and outdoor screenings.", attributes: ["5000 Lumens","Full HD 1080p","HDMI & Wireless","Keystone Correction"] },
  6:  { id: 6,  name: "JBL Professional Speaker",  category: "Audio",          pricePerDay: 650,  deposit: 2700,  rating: 4.7, reviews: 73,  image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80", description: "1000W peak power speaker for concerts, events, and outdoor venues.", attributes: ["1000W Peak Power","15\" Woofer","Built-in DSP","Bluetooth 5.0"] },
  7:  { id: 7,  name: "Shure SM58 Microphone",     category: "Audio",          pricePerDay: 350,  deposit: 1500,  rating: 4.9, reviews: 112, image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80", description: "Industry-standard cardioid dynamic microphone for vocals and live performances.", attributes: ["Cardioid Dynamic","Pneumatic Shock Mount","Frequency 50-15kHz","XLR Output"] },
  8:  { id: 8,  name: "DeWalt Professional Drill",  category: "Tools",          pricePerDay: 450,  deposit: 2000,  rating: 4.8, reviews: 42,  image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80", description: "20V MAX cordless drill with brushless motor for professional construction tasks.", attributes: ["20V MAX Brushless","2-Speed Settings","LED Work Light","Includes 2 Batteries"] },
  9:  { id: 9,  name: "DJI Ronin Camera Gimbal",   category: "Cameras",        pricePerDay: 750,  deposit: 6500,  rating: 4.8, reviews: 39,  image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=900&q=80", description: "3-axis motorised gimbal stabiliser for smooth cinematic video production.", attributes: ["3-Axis Stabilisation","12hr Battery","ActiveTrack 5.0","Payload up to 4.5kg"] },
  10: { id: 10, name: "LED Event Lighting Kit",     category: "Event Equipment",pricePerDay: 600,  deposit: 3500,  rating: 4.6, reviews: 31,  image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80", description: "Professional RGB LED stage lighting kit for events, performances, and studio photography.", attributes: ["RGBW 4-in-1 LED","DMX Control","16.7M Colour Options","Wireless Sync"] },
  11: { id: 11, name: "GoPro HERO 12",              category: "Cameras",        pricePerDay: 600,  deposit: 3000,  rating: 4.8, reviews: 92,  image: "https://images.unsplash.com/photo-1564466809058-bf4114d55352?auto=format&fit=crop&w=900&q=80", description: "Waterproof action camera with HyperSmooth 6.0 stabilisation. Perfect for adventure and travel.", attributes: ["5.3K60 Video","HyperSmooth 6.0","Waterproof 10m","HDR Mode"] },
  12: { id: 12, name: "Portable PA System",         category: "Event Equipment",pricePerDay: 950,  deposit: 4500,  rating: 4.7, reviews: 28,  image: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80", description: "Complete portable PA system with mixer, speaker, and mic for parties and outdoor events.", attributes: ["12\" Speaker","4-Channel Mixer","Wireless Mic Included","Rechargeable Battery"] },
};

const PERIODS = [
  { id: 1, label: "1 Day",   days: 1,  discount: 0    },
  { id: 2, label: "3 Days",  days: 3,  discount: 0.05 },
  { id: 3, label: "1 Week",  days: 7,  discount: 0.10 },
  { id: 4, label: "2 Weeks", days: 14, discount: 0.15 },
  { id: 5, label: "1 Month", days: 30, discount: 0.20 },
];

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = PRODUCTS[Number(id)];

  const [selectedPeriod, setSelectedPeriod] = useState(PERIODS[0]);
  const [startDate, setStartDate]           = useState("");
  const [added, setAdded]                   = useState(false);

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-white">
        <Navbar />
        <div className="flex flex-1 items-center justify-center text-center px-6">
          <div>
            <Package size={48} className="mx-auto mb-4 text-slate-300" />
            <h2 className="text-2xl font-bold text-slate-800">Product not found</h2>
            <Link to="/catalog" className="mt-4 inline-block text-indigo-600 font-semibold hover:underline">
              ← Back to catalog
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const rentalPrice = product.pricePerDay * selectedPeriod.days * (1 - selectedPeriod.discount);
  const today = new Date().toISOString().split("T")[0];

  const endDate = (() => {
    if (!startDate) return "";
    const d = new Date(startDate);
    d.setDate(d.getDate() + selectedPeriod.days);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  })();

  const handleAddToCart = () => {
    const cart = JSON.parse(localStorage.getItem("rentify_cart") || "[]");
    const item = {
      id: product.id,
      name: product.name,
      image: product.image,
      pricePerDay: product.pricePerDay,
      deposit: product.deposit,
      period: selectedPeriod,
      rentalPrice,
      startDate,
    };
    const existing = cart.findIndex((c) => c.id === product.id);
    if (existing >= 0) {
      cart[existing] = item;
    } else {
      cart.push(item);
    }
    localStorage.setItem("rentify_cart", JSON.stringify(cart));
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link to="/catalog" className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600">
          <ChevronLeft size={16} />
          Back to Catalog
        </Link>

        <div className="grid gap-12 lg:grid-cols-2">

          {/* ── LEFT: Image ──────────────────────── */}
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl bg-slate-100 shadow-lg">
              <img
                src={product.image}
                alt={product.name}
                className="h-96 w-full object-cover lg:h-[480px]"
              />
            </div>
            {/* Attributes */}
            <div className="grid grid-cols-2 gap-3">
              {product.attributes.map((a) => (
                <div key={a} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <Check size={14} className="shrink-0 text-indigo-500" />
                  <span className="text-xs font-semibold text-slate-700">{a}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Details + Booking ─────────── */}
          <div className="flex flex-col gap-6">
            {/* Category + rating */}
            <div>
              <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                {product.category}
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                {product.name}
              </h1>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className={i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-slate-200 fill-slate-200"} />
                  ))}
                </div>
                <span className="text-sm font-semibold text-slate-700">{product.rating}</span>
                <span className="text-sm text-slate-400">({product.reviews} reviews)</span>
              </div>
              <p className="mt-4 leading-7 text-slate-500">{product.description}</p>
            </div>

            {/* Rental period selector */}
            <div>
              <label className="mb-3 block text-sm font-bold text-slate-800">
                Select Rental Period
              </label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {PERIODS.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPeriod(p)}
                    className={`rounded-xl border-2 px-2 py-3 text-center transition
                      ${selectedPeriod.id === p.id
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
                type="date"
                min={today}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 w-full max-w-xs rounded-xl border border-slate-200 px-4 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
              />
              {startDate && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock size={12} />
                  Returns by: <span className="font-semibold text-slate-700">{endDate}</span>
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
                    ₹{product.pricePerDay.toLocaleString()}/day × {selectedPeriod.days} day{selectedPeriod.days > 1 ? "s" : ""}
                    {selectedPeriod.discount > 0 && ` (${(selectedPeriod.discount * 100).toFixed(0)}% off)`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase text-indigo-400">Security Deposit</p>
                  <p className="text-xl font-bold text-indigo-700">₹{product.deposit.toLocaleString()}</p>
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
                {added ? (
                  <><Check size={18} /> Added to Cart!</>
                ) : (
                  <><ShoppingCart size={18} /> {startDate ? "Add to Cart" : "Select a start date"}</>
                )}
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
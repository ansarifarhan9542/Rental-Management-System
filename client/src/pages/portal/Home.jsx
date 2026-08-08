import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Search,
  CalendarDays,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  BadgeCheck,
  RotateCcw,
  Headphones,
  Heart,
  Star,
  Camera,
  Laptop,
  Projector,
  Speaker,
  Wrench,
  Tent,
  Package,
  CreditCard,
  Truck,
  RefreshCw,
  Bike,
  Smartphone,
  Sofa,
  Gamepad2,
  WashingMachine,
  Car,
  Home as HomeIcon,
} from "lucide-react";

/* =========================================================
   CATEGORIES
========================================================= */

const categories = [
  {
    name: "Cars & Bikes",
    slug: "cars-bikes",
    count: "45+ items",
    icon: Bike,
  },
  {
    name: "Electronics",
    slug: "electronics",
    count: "150+ items",
    icon: Smartphone,
  },
  {
    name: "Laptops",
    slug: "laptops",
    count: "80+ items",
    icon: Laptop,
  },
  {
    name: "Cameras",
    slug: "cameras",
    count: "120+ items",
    icon: Camera,
  },
  {
    name: "Projectors",
    slug: "projectors",
    count: "60+ items",
    icon: Projector,
  },
  {
    name: "Audio",
    slug: "audio",
    count: "90+ items",
    icon: Speaker,
  },
  {
    name: "Tools",
    slug: "tools",
    count: "70+ items",
    icon: Wrench,
  },
  {
    name: "Furniture",
    slug: "furniture",
    count: "50+ items",
    icon: Sofa,
  },
  {
    name: "Gaming",
    slug: "gaming",
    count: "40+ items",
    icon: Gamepad2,
  },
  {
    name: "Home Appliances",
    slug: "home-appliances",
    count: "65+ items",
    icon: WashingMachine,
  },
  {
    name: "Outdoor",
    slug: "outdoor",
    count: "55+ items",
    icon: Tent,
  },
  {
    name: "Event Equipment",
    slug: "event-equipment",
    count: "110+ items",
    icon: Package,
  },
];

/* =========================================================
   PRODUCTS

   IMPORTANT:
   These are direct image URLs.
   Do NOT wrap them in Markdown [ ] ( ).
========================================================= */

const products = [
  {
    id: 1,
    name: "Royal Enfield Classic 350",
    category: "Cars & Bikes",
    price: 899,
    rating: 4.9,
    reviews: 142,
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Royal+Enfield+Classic+350",
  },

  {
    id: 2,
    name: "Honda Activa Scooter",
    category: "Cars & Bikes",
    price: 499,
    rating: 4.8,
    reviews: 126,
    image:
      "https://images.unsplash.com/photo-1558981285-6f0c94958bb6?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/fdf2f8/be185d?text=Honda+Activa",
  },

  {
    id: 3,
    name: "MacBook Air M2",
    category: "Laptops",
    price: 799,
    rating: 4.9,
    reviews: 218,
    image:
      "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=MacBook+Air+M2",
  },

  {
    id: 4,
    name: "iPhone 15 Pro",
    category: "Electronics",
    price: 699,
    rating: 4.9,
    reviews: 187,
    image:
      "https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f1f5f9/334155?text=iPhone+15+Pro",
  },

  {
    id: 5,
    name: "Canon EOS R50 Camera",
    category: "Cameras",
    price: 850,
    rating: 4.8,
    reviews: 104,
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Canon+EOS+R50",
  },

  {
    id: 6,
    name: "4K Home Projector",
    category: "Projectors",
    price: 999,
    rating: 4.7,
    reviews: 76,
    image:
      "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/fdf2f8/be185d?text=4K+Projector",
  },

  {
    id: 7,
    name: "JBL Party Speaker",
    category: "Audio",
    price: 599,
    rating: 4.8,
    reviews: 92,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=JBL+Speaker",
  },

  {
    id: 8,
    name: "PlayStation 5",
    category: "Gaming",
    price: 749,
    rating: 4.9,
    reviews: 165,
    image:
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f1f5f9/334155?text=PlayStation+5",
  },

  {
    id: 9,
    name: "Bosch Professional Drill",
    category: "Tools",
    price: 349,
    rating: 4.8,
    reviews: 68,
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Power+Drill",
  },

  {
    id: 10,
    name: "4 Person Camping Tent",
    category: "Outdoor",
    price: 399,
    rating: 4.7,
    reviews: 54,
    image:
      "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f0fdf4/166534?text=Camping+Tent",
  },

  {
    id: 11,
    name: "Modern Office Chair",
    category: "Furniture",
    price: 299,
    rating: 4.6,
    reviews: 41,
    image:
      "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f8fafc/334155?text=Office+Chair",
  },

  {
    id: 12,
    name: "DJI Mini Drone",
    category: "Electronics",
    price: 899,
    rating: 4.9,
    reviews: 91,
    image:
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=DJI+Mini+Drone",
  },

  {
    id: 13,
    name: "Toyota Car Rental",
    category: "Cars & Bikes",
    price: 2499,
    rating: 4.8,
    reviews: 88,
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Car+Rental",
  },

  {
    id: 14,
    name: "Samsung Galaxy Smartphone",
    category: "Electronics",
    price: 499,
    rating: 4.8,
    reviews: 113,
    image:
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f1f5f9/334155?text=Samsung+Galaxy",
  },

  {
    id: 15,
    name: "Washing Machine",
    category: "Home Appliances",
    price: 699,
    rating: 4.7,
    reviews: 63,
    image:
      "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/eef2ff/3730a3?text=Washing+Machine",
  },

  {
    id: 16,
    name: "Sofa Set",
    category: "Furniture",
    price: 899,
    rating: 4.6,
    reviews: 52,
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=85",
    fallback:
      "https://placehold.co/900x600/f8fafc/334155?text=Sofa+Set",
  },
];

/* =========================================================
   HOW IT WORKS
========================================================= */

const steps = [
  {
    number: 1,
    title: "Choose Product",
    description: "Browse and select the product you need.",
    icon: Search,
  },
  {
    number: 2,
    title: "Select Dates",
    description: "Pick your rental start and end dates.",
    icon: CalendarDays,
  },
  {
    number: 3,
    title: "Pay Securely",
    description: "Pay the deposit online securely.",
    icon: CreditCard,
  },
  {
    number: 4,
    title: "Collect or Delivery",
    description: "Collect from store or get it delivered.",
    icon: Truck,
  },
  {
    number: 5,
    title: "Use & Enjoy",
    description: "Use the product for your needs.",
    icon: Package,
  },
  {
    number: 6,
    title: "Return & Refund",
    description: "Return the product and get your deposit back.",
    icon: RefreshCw,
  },
];

/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(date) {
  if (!date) return "";

  return new Date(date + "T00:00:00").toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

/* =========================================================
   HOME
========================================================= */

export default function Home() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [searchMessage, setSearchMessage] = useState("");

  const today = new Date().toISOString().split("T")[0];

  /* =======================================================
     FILTER PRODUCTS
  ======================================================= */

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        searchText === "" ||
        product.name.toLowerCase().includes(searchText) ||
        product.category.toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All Categories" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  /* =======================================================
     SEARCH
  ======================================================= */

  const handleSearch = () => {
    if (startDate && endDate && endDate < startDate) {
      setSearchMessage(
        "End date cannot be before the start date."
      );
      return;
    }

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (startDate) {
      params.set("startDate", startDate);
    }

    if (endDate) {
      params.set("endDate", endDate);
    }

    if (category !== "All Categories") {
      params.set("category", category);
    }

    navigate(`/catalog?${params.toString()}`);
  };

  /* =======================================================
     CATEGORY CLICK
  ======================================================= */

  const handleCategoryClick = (categoryName) => {
    navigate(
      `/catalog?category=${encodeURIComponent(categoryName)}`
    );
  };

  /* =======================================================
     IMAGE ERROR HANDLER
  ======================================================= */

  const handleImageError = (event, fallback) => {
    const img = event.currentTarget;

    if (img.dataset.fallbackUsed === "true") {
      return;
    }

    img.dataset.fallbackUsed = "true";
    img.src = fallback;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white shadow-lg shadow-indigo-200">
              R
            </div>

            <span className="text-2xl font-extrabold tracking-tight text-indigo-950">
              Rentify
            </span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <Link
              to="/catalog"
              className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
            >
              Products
            </Link>

            <a
              href="#categories"
              className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
            >
              Categories
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
            >
              How It Works
            </a>

            <a
              href="#support"
              className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
            >
              Support
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden px-4 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 sm:block"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative overflow-hidden bg-gradient-to-br from-white via-indigo-50/50 to-pink-50">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pink-200/30 blur-3xl" />

        <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 lg:px-8 lg:pb-16 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-5 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
                Premium rentals made simple
              </div>

              <h1 className="max-w-xl text-5xl font-black leading-tight tracking-tight text-indigo-950 sm:text-6xl">
                Rent Anything,
                <span className="block bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                  Anytime.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
                From bikes and smartphones to cameras,
                laptops, tools and event equipment, find
                everything you need for every moment.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  onClick={() => navigate("/catalog")}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
                >
                  Browse Products
                  <ArrowRight size={18} />
                </button>

                <a
                  href="#categories"
                  className="rounded-xl border border-indigo-200 bg-white px-6 py-3.5 font-semibold text-indigo-700 transition hover:bg-indigo-50"
                >
                  Explore Categories
                </a>
              </div>
            </div>

            {/* HERO GRAPHIC */}

            <div className="relative hidden min-h-[390px] lg:block">
              <div className="absolute right-12 top-4 h-56 w-56 rotate-3 rounded-[2rem] bg-indigo-100 shadow-xl" />

              <div className="absolute right-32 top-20 flex h-36 w-36 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=500&q=80"
                  alt="Bike"
                  className="h-full w-full object-cover"
                  onError={(e) =>
                    handleImageError(
                      e,
                      "https://placehold.co/500x500/eef2ff/3730a3?text=Bike"
                    )
                  }
                />
              </div>

              <div className="absolute right-0 top-32 flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl bg-pink-100 shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=500&q=80"
                  alt="Smartphone"
                  className="h-full w-full object-cover"
                  onError={(e) =>
                    handleImageError(
                      e,
                      "https://placehold.co/500x500/fdf2f8/be185d?text=Phone"
                    )
                  }
                />
              </div>

              <div className="absolute bottom-4 right-32 flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl bg-purple-100 shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=500&q=80"
                  alt="Laptop"
                  className="h-full w-full object-cover"
                  onError={(e) =>
                    handleImageError(
                      e,
                      "https://placehold.co/500x500/eef2ff/3730a3?text=Laptop"
                    )
                  }
                />
              </div>

              <div className="absolute bottom-0 right-0 flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl bg-pink-100 shadow-xl">
                <img
                  src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80"
                  alt="Camera"
                  className="h-full w-full object-cover"
                  onError={(e) =>
                    handleImageError(
                      e,
                      "https://placehold.co/500x500/fdf2f8/be185d?text=Camera"
                    )
                  }
                />
              </div>
            </div>
          </div>

          {/* =================================================
              SEARCH
          ================================================= */}

          <div className="relative z-10 mt-10 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-indigo-100">
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-5">
              {/* SEARCH */}

              <div className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-slate-50">
                <Search
                  size={20}
                  className="text-slate-400"
                />

                <div className="min-w-0 flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    Search Product
                  </label>

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSearchMessage("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSearch();
                      }
                    }}
                    placeholder="e.g. Bike, Camera..."
                    className="w-full border-0 bg-transparent p-0 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* START DATE */}

              <div className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-slate-50">
                <CalendarDays
                  size={20}
                  className="text-slate-400"
                />

                <div className="min-w-0 flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    Start Date
                  </label>

                  <input
                    type="date"
                    min={today}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);

                      if (
                        endDate &&
                        e.target.value &&
                        endDate < e.target.value
                      ) {
                        setEndDate("");
                      }

                      setSearchMessage("");
                    }}
                    className="w-full cursor-pointer border-0 bg-transparent p-0 text-sm font-medium text-slate-700 outline-none"
                  />

                  {startDate && (
                    <span className="text-xs text-indigo-600">
                      {formatDate(startDate)}
                    </span>
                  )}
                </div>
              </div>

              {/* END DATE */}

              <div className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-slate-50">
                <CalendarDays
                  size={20}
                  className="text-slate-400"
                />

                <div className="min-w-0 flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    End Date
                  </label>

                  <input
                    type="date"
                    min={startDate || today}
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setSearchMessage("");
                    }}
                    className="w-full cursor-pointer border-0 bg-transparent p-0 text-sm font-medium text-slate-700 outline-none"
                  />

                  {endDate && (
                    <span className="text-xs text-indigo-600">
                      {formatDate(endDate)}
                    </span>
                  )}
                </div>
              </div>

              {/* CATEGORY */}

              <div className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-slate-50">
                <Package
                  size={20}
                  className="text-slate-400"
                />

                <div className="min-w-0 flex-1">
                  <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    Category
                  </label>

                  <div className="relative">
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        setSearchMessage("");
                      }}
                      className="w-full cursor-pointer appearance-none border-0 bg-transparent p-0 pr-5 text-sm font-medium text-slate-700 outline-none"
                    >
                      <option>All Categories</option>

                      {categories.map((item) => (
                        <option
                          key={item.name}
                          value={item.name}
                        >
                          {item.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-0 top-0.5 text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* SEARCH BUTTON */}

              <button
                onClick={handleSearch}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                <Search size={18} />
                Search
              </button>
            </div>

            {searchMessage && (
              <div className="px-4 pb-2 pt-3 text-sm font-medium text-red-500">
                {searchMessage}
              </div>
            )}
          </div>

          {/* BENEFITS */}

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Secure Payments",
                text: "100% safe & secure",
              },
              {
                icon: BadgeCheck,
                title: "Verified Products",
                text: "Quality you can trust",
              },
              {
                icon: RotateCcw,
                title: "Easy Returns",
                text: "Hassle-free experience",
              },
              {
                icon: Headphones,
                title: "24/7 Support",
                text: "We're here to help",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                    <Icon size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {item.title}
                    </p>

                    <p className="text-xs text-slate-500">
                      {item.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          CATEGORIES
      ===================================================== */}

      <section
        id="categories"
        className="bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-wider text-indigo-600">
                Explore
              </p>

              <h2 className="text-3xl font-extrabold text-indigo-950">
                Popular Categories
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Rent everyday products for work, travel and life.
              </p>
            </div>

            <button
              onClick={() => navigate("/catalog")}
              className="hidden items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800 sm:flex"
            >
              View all
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {categories.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() =>
                    handleCategoryClick(item.name)
                  }
                  className="group rounded-2xl border border-slate-100 bg-white p-5 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    <Icon size={28} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-800">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.count}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          FEATURED PRODUCTS
      ===================================================== */}

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="mb-2 text-sm font-bold uppercase tracking-wider text-indigo-600">
                Top Picks
              </p>

              <h2 className="text-3xl font-extrabold text-indigo-950">
                Popular Products
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Real-world products people rent every day.
              </p>
            </div>

            <button
              onClick={() => navigate("/catalog")}
              className="hidden items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800 sm:flex"
            >
              View all products
              <ArrowRight size={16} />
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
              <Search
                size={40}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                No products found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try a different product name or category.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* PRODUCT IMAGE */}

                  <div className="relative h-52 overflow-hidden bg-slate-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      onError={(e) =>
                        handleImageError(
                          e,
                          product.fallback
                        )
                      }
                    />

                    <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
                      {product.category}
                    </div>

                    <button
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm transition hover:text-pink-500"
                    >
                      <Heart size={17} />
                    </button>
                  </div>

                  {/* PRODUCT DETAILS */}

                  <div className="p-4">
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-600">
                      <Star
                        size={13}
                        fill="currentColor"
                        className="text-yellow-400"
                      />

                      {product.rating}

                      <span className="font-normal text-slate-400">
                        ({product.reviews} reviews)
                      </span>
                    </div>

                    <h3 className="mt-2 min-h-[40px] text-sm font-bold text-slate-800">
                      {product.name}
                    </h3>

                    <div className="mt-3 flex items-center justify-between">
                      <p>
                        <span className="font-extrabold text-indigo-700">
                          ₹
                          {product.price.toLocaleString(
                            "en-IN"
                          )}
                        </span>

                        <span className="text-xs text-slate-400">
                          {" "}
                          / day
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        navigate(
                          `/catalog?search=${encodeURIComponent(
                            product.name
                          )}`
                        )
                      }
                      className="mt-4 w-full rounded-lg border border-indigo-200 py-2.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                    >
                      Rent Now →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          HOW IT WORKS
      ===================================================== */}

      <section
        id="how-it-works"
        className="bg-white py-20"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-600">
              Simple Process
            </p>

            <h2 className="mt-2 text-3xl font-extrabold text-indigo-950 sm:text-4xl">
              How It Works
            </h2>

            <p className="mt-4 text-slate-500">
              Rent your favorite products in just a few
              simple steps.
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3 lg:grid-cols-6">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="text-center"
                >
                  <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                    <Icon size={25} />

                    <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-pink-500 text-xs font-bold text-white">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-slate-800">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        id="support"
        className="border-t border-slate-100 bg-slate-50"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-8">
          <div>
            <Link
              to="/"
              className="text-2xl font-extrabold text-indigo-700"
            >
              Rentify
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">
              Your one-stop platform to rent bikes,
              electronics, cameras, tools, furniture and
              more.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-800">
              Categories
            </h3>

            <div className="mt-4 space-y-3 text-sm text-slate-500">
              <p>Cars & Bikes</p>
              <p>Electronics</p>
              <p>Cameras</p>
              <p>Tools</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-800">
              Support
            </h3>

            <div className="mt-4 space-y-3 text-sm text-slate-500">
              <p>Help Center</p>
              <p>FAQs</p>
              <p>Terms of Service</p>
              <p>Privacy Policy</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-800">
              Contact Us
            </h3>

            <div className="mt-4 space-y-3 text-sm text-slate-500">
              <p>+91 98765 43210</p>
              <p>hello@rentify.com</p>
              <p>Bengaluru, India</p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
          © 2026 Rentify. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
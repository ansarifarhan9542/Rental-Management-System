import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  CalendarDays,
  SlidersHorizontal,
  ArrowLeft,
  Star,
  ShoppingBag,
} from "lucide-react";

/* -------------------------------------------------
   PRODUCT DATA
------------------------------------------------- */

const products = [
  {
    id: 1,
    name: "Canon EOS R6 Mark II",
    category: "Cameras",
    price: 85,
    rating: 4.9,
    reviews: 124,
    image:
      "https://images.unsplash.com/photo-1606986628253-8f8b8e4f2b7f?auto=format&fit=crop&w=900&q=80",
    description: "Professional full-frame mirrorless camera.",
  },
  {
    id: 2,
    name: "Sony Alpha A7 IV",
    category: "Cameras",
    price: 95,
    rating: 4.8,
    reviews: 98,
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
    description: "Versatile full-frame camera for photo and video.",
  },
  {
    id: 3,
    name: "MacBook Pro 14-inch",
    category: "Laptops",
    price: 70,
    rating: 4.9,
    reviews: 87,
    image:
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
    description: "Powerful laptop for creative and professional work.",
  },
  {
    id: 4,
    name: "Dell XPS 15",
    category: "Laptops",
    price: 55,
    rating: 4.7,
    reviews: 64,
    image:
      "https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=900&q=80",
    description: "Premium Windows laptop for work and productivity.",
  },
  {
    id: 5,
    name: "Epson PowerLite Projector",
    category: "Projectors",
    price: 60,
    rating: 4.8,
    reviews: 51,
    image:
      "https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&w=900&q=80",
    description: "Bright projector for presentations and events.",
  },
  {
    id: 6,
    name: "JBL Professional Speaker",
    category: "Audio",
    price: 45,
    rating: 4.7,
    reviews: 73,
    image:
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80",
    description: "Powerful portable speaker for events and parties.",
  },
  {
    id: 7,
    name: "Shure SM58 Microphone",
    category: "Audio",
    price: 25,
    rating: 4.9,
    reviews: 112,
    image:
      "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80",
    description: "Industry-standard microphone for vocals and events.",
  },
  {
    id: 8,
    name: "DeWalt Professional Drill",
    category: "Tools",
    price: 30,
    rating: 4.8,
    reviews: 42,
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
    description: "Cordless professional drill for construction work.",
  },
  {
    id: 9,
    name: "DJI Ronin Camera Gimbal",
    category: "Cameras",
    price: 50,
    rating: 4.8,
    reviews: 39,
    image:
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=900&q=80",
    description: "Stabilized camera gimbal for smooth video production.",
  },
  {
    id: 10,
    name: "LED Event Lighting Kit",
    category: "Event Equipment",
    price: 40,
    rating: 4.6,
    reviews: 31,
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80",
    description: "Professional lighting equipment for events.",
  },
  {
    id: 11,
    name: "GoPro HERO 12",
    category: "Cameras",
    price: 40,
    rating: 4.8,
    reviews: 92,
    image:
      "https://images.unsplash.com/photo-1564466809058-bf4114d55352?auto=format&fit=crop&w=900&q=80",
    description: "Compact action camera for travel and adventure.",
  },
  {
    id: 12,
    name: "Portable PA System",
    category: "Event Equipment",
    price: 65,
    rating: 4.7,
    reviews: 28,
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80",
    description: "Portable sound system for parties and outdoor events.",
  },
];

/* -------------------------------------------------
   CATEGORIES
------------------------------------------------- */

const categories = [
  "All Categories",
  "Cameras",
  "Laptops",
  "Projectors",
  "Audio",
  "Tools",
  "Event Equipment",
];

/* -------------------------------------------------
   CATALOG
------------------------------------------------- */

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get("search") || "";
  const initialCategory =
    searchParams.get("category") || "All Categories";
  const initialStartDate = searchParams.get("startDate") || "";
  const initialEndDate = searchParams.get("endDate") || "";

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);

  /* -------------------------------------------------
     FILTER PRODUCTS
  ------------------------------------------------- */

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  /* -------------------------------------------------
     SEARCH HANDLER
  ------------------------------------------------- */

  function handleSearch(event) {
    event.preventDefault();

    const params = {};

    if (search.trim()) {
      params.search = search.trim();
    }

    if (category !== "All Categories") {
      params.category = category;
    }

    if (startDate) {
      params.startDate = startDate;
    }

    if (endDate) {
      params.endDate = endDate;
    }

    setSearchParams(params);
  }

  /* -------------------------------------------------
     CLEAR FILTERS
  ------------------------------------------------- */

  function clearFilters() {
    setSearch("");
    setCategory("All Categories");
    setStartDate("");
    setEndDate("");
    setSearchParams({});
  }

  /* -------------------------------------------------
     DATE VALIDATION
  ------------------------------------------------- */

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-slate-50">

      {/* -------------------------------------------------
          NAVBAR
      ------------------------------------------------- */}

      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

          <Link
            to="/"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
              R
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                RentEasy
              </h1>

              <p className="text-xs text-slate-500">
                Rent. Use. Return.
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link
              to="/"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              Home
            </Link>

            <Link
              to="/catalog"
              className="text-sm font-semibold text-blue-600"
            >
              Browse Products
            </Link>

            <Link
              to="/login"
              className="text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Create Account
            </Link>
          </div>
        </div>
      </nav>

      {/* -------------------------------------------------
          HEADER
      ------------------------------------------------- */}

      <section className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
                Rental Catalog
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Find the equipment you need
              </h2>

              <p className="mt-3 max-w-2xl text-slate-500">
                Browse cameras, laptops, projectors, audio equipment,
                tools and event equipment available for rent.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ShoppingBag size={18} />
              <span>
                {filteredProducts.length} products available
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* -------------------------------------------------
          FILTER SECTION
      ------------------------------------------------- */}

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

          <form
            onSubmit={handleSearch}
            className="grid gap-4 lg:grid-cols-5"
          >

            {/* SEARCH */}

            <div className="lg:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Search Product
              </label>

              <div className="relative">    
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search cameras, laptops..."
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* START DATE */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Start Date
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  value={startDate}
                  min={today}
                  onChange={(e) => {
                    setStartDate(e.target.value);

                    if (
                      endDate &&
                      e.target.value > endDate
                    ) {
                      setEndDate("");
                    }
                  }}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* END DATE */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                End Date
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  value={endDate}
                  min={startDate || today}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* CATEGORY */}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                {categories.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* BUTTONS */}

            <div className="flex gap-3 lg:col-span-5">

              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Search size={18} />
                Search
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <SlidersHorizontal size={17} />
                Clear Filters
              </button>

            </div>
          </form>

        </div>
      </section>

      {/* -------------------------------------------------
          PRODUCTS
      ------------------------------------------------- */}

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* FILTER INFO */}

        {(search || category !== "All Categories" || startDate || endDate) && (
          <div className="mb-8 flex flex-wrap items-center gap-2">

            <span className="text-sm font-medium text-slate-500">
              Active filters:
            </span>

            {search && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                Search: {search}
              </span>
            )}

            {category !== "All Categories" && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                {category}
              </span>
            )}

            {startDate && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                From: {startDate}
              </span>
            )}

            {endDate && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                Until: {endDate}
              </span>
            )}

          </div>
        )}

        {/* PRODUCTS */}

        {filteredProducts.length > 0 ? (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">
                  Available Products
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Choose the equipment you want to rent.
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {filteredProducts.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.id}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* IMAGE */}

                  <div className="relative h-56 overflow-hidden bg-slate-100">

                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
                      {product.category}
                    </div>

                  </div>

                  {/* CONTENT */}

                  <div className="p-5">

                    <div className="mb-2 flex items-center gap-1">
                      <Star
                        size={15}
                        className="fill-yellow-400 text-yellow-400"
                      />

                      <span className="text-sm font-semibold text-slate-700">
                        {product.rating}
                      </span>

                      <span className="text-xs text-slate-400">
                        ({product.reviews})
                      </span>
                    </div>

                    <h4 className="line-clamp-1 text-lg font-bold text-slate-900">
                      {product.name}
                    </h4>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {product.description}
                    </p>

                    <div className="mt-5 flex items-end justify-between">

                      <div>
                        <span className="text-2xl font-bold text-slate-900">
                          ${product.price}
                        </span>

                        <span className="ml-1 text-sm text-slate-500">
                          / day
                        </span>
                      </div>

                      <span className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-blue-700">
                        View
                      </span>

                    </div>

                  </div>
                </Link>
              ))}

            </div>
          </>
        ) : (

          /* -------------------------------------------------
             EMPTY STATE
          ------------------------------------------------- */

          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-20 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Search
                size={28}
                className="text-slate-400"
              />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No products found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              We couldn't find any products matching your search.
              Try another product name or choose a different category.
            </p>

            <button
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Show All Products
            </button>

          </div>
        )}

      </main>

      {/* -------------------------------------------------
          FOOTER
      ------------------------------------------------- */}

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center sm:px-6 lg:px-8">

          <p className="text-sm text-slate-500">
            © 2026 RentEasy. Equipment rental made simple.
          </p>

        </div>
      </footer>

    </div>
  );
}

import { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  CalendarDays,
  SlidersHorizontal,
  ArrowLeft,
  Star,
  ShoppingBag,
  Package,
} from "lucide-react";
import { getCatalog } from "../../services/rentalServise";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import ErrorAlert     from "../../components/shared/ErrorAlert";

const FALLBACK_CATEGORIES = [
  "All Categories","Cameras","Laptops","Projectors","Audio","Tools","Event Equipment",
];


export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search,    setSearch]    = useState(searchParams.get("search")   || "");
  const [category,  setCategory]  = useState(searchParams.get("category") || "All Categories");
  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "");
  const [endDate,   setEndDate]   = useState(searchParams.get("endDate")  || "");

  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  const today = new Date().toISOString().split("T")[0];

  /* ── Fetch products from API ────────────────────── */
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (searchParams.get("search"))    params.search    = searchParams.get("search");
      if (searchParams.get("category") && searchParams.get("category") !== "All Categories")
        params.category = searchParams.get("category");
      if (searchParams.get("startDate")) params.startDate = searchParams.get("startDate");
      if (searchParams.get("endDate"))   params.endDate   = searchParams.get("endDate");

      const res  = await getCatalog(params);
      const data = res.data?.data || res.data || [];
      const list = Array.isArray(data) ? data : data.products || [];
      setProducts(list);

      // Derive unique categories from returned products
      if (!searchParams.get("category") && !searchParams.get("search")) {
        const cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
        if (cats.length > 0) setCategories(["All Categories", ...cats]);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  /* ── Search handler ─────────────────────────────── */
  function handleSearch(e) {
    e.preventDefault();
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (category !== "All Categories") params.category = category;
    if (startDate) params.startDate = startDate;
    if (endDate)   params.endDate   = endDate;
    setSearchParams(params);
  }

  function clearFilters() {
    setSearch(""); setCategory("All Categories"); setStartDate(""); setEndDate("");
    setSearchParams({});
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Navbar ─────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">R</div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Rentify</h1>
              <p className="text-xs text-slate-500">Rent. Use. Return.</p>
            </div>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            <Link to="/"        className="text-sm font-medium text-slate-600 hover:text-indigo-600">Home</Link>
            <Link to="/catalog" className="text-sm font-semibold text-indigo-600">Browse Products</Link>
            <Link to="/cart"    className="text-sm font-medium text-slate-600 hover:text-indigo-600">Cart</Link>
            <Link to="/login"   className="text-sm font-medium text-slate-600 hover:text-indigo-600">Login</Link>
            <Link to="/register" className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
              Create Account
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Header ──────────────────────────── */}
      <section className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600">
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">Rental Catalog</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Find the equipment you need</h2>
              <p className="mt-3 max-w-2xl text-slate-500">
                Browse cameras, laptops, projectors, audio equipment, tools and event equipment available for rent.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ShoppingBag size={18} />
              <span>{products.length} products available</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Filters ─────────────────────────── */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <form onSubmit={handleSearch} className="grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">Search Product</label>
              <div className="relative">
                <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search cameras, laptops..."
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Start Date</label>
              <div className="relative">
                <CalendarDays size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="date" value={startDate} min={today}
                  onChange={(e) => { setStartDate(e.target.value); if (endDate && e.target.value > endDate) setEndDate(""); }}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">End Date</label>
              <div className="relative">
                <CalendarDays size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="date" value={endDate} min={startDate || today}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-11 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100">
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex gap-3 lg:col-span-5">
              <button type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 text-sm font-semibold text-white transition hover:bg-indigo-700">
                <Search size={18} /> Search
              </button>
              <button type="button" onClick={clearFilters}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                <SlidersHorizontal size={17} /> Clear Filters
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ── Products ────────────────────────── */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

        {/* Active filter chips */}
        {(searchParams.get("search") || (searchParams.get("category") && searchParams.get("category") !== "All Categories") || searchParams.get("startDate") || searchParams.get("endDate")) && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-slate-500">Active filters:</span>
            {searchParams.get("search") && <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">Search: {searchParams.get("search")}</span>}
            {searchParams.get("category") && searchParams.get("category") !== "All Categories" && <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">{searchParams.get("category")}</span>}
            {searchParams.get("startDate") && <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">From: {searchParams.get("startDate")}</span>}
            {searchParams.get("endDate")   && <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">Until: {searchParams.get("endDate")}</span>}
          </div>
        )}

        {loading ? (
          <LoadingSpinner text="Loading products..." />
        ) : error ? (
          <ErrorAlert message={error} onRetry={fetchProducts} />
        ) : products.length > 0 ? (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Available Products</h3>
                <p className="mt-1 text-sm text-slate-500">Choose the equipment you want to rent.</p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product.id || product._id}
                  to={`/product/${product.id || product._id}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-56 overflow-hidden bg-slate-100">
                    <img
                      src={product.image_url || product.image || `https://images.unsplash.com/photo-1606986628253-8f8b8e4f2b7f?auto=format&fit=crop&w=900&q=80`}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
                      {product.category}
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="mb-2 flex items-center gap-1">
                      <Star size={15} className="fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold text-slate-700">{product.rating || "4.8"}</span>
                      <span className="text-xs text-slate-400">({product.reviews || product.total_rentals || 0})</span>
                    </div>
                    <h4 className="line-clamp-1 text-lg font-bold text-slate-900">{product.name}</h4>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{product.description}</p>
                    <div className="mt-5 flex items-end justify-between">
                      <div>
                        <span className="text-2xl font-bold text-slate-900">
                          ₹{Number(product.base_price_per_day || product.price || product.pricePerDay || 0).toLocaleString()}
                        </span>
                        <span className="ml-1 text-sm text-slate-500">/ day</span>
                      </div>
                      <span className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-indigo-700">
                        View
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Package size={28} className="text-slate-400" />
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-900">No products found</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              We couldn&apos;t find any products matching your search. Try another product name or choose a different category.
            </p>
            <button onClick={clearFilters} className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700">
              Show All Products
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center sm:px-6 lg:px-8">
          <p className="text-sm text-slate-500">© 2026 Rentify. Equipment rental made simple.</p>
        </div>
      </footer>
    </div>
  );
}

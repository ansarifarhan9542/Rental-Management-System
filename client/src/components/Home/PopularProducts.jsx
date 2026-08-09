import { ArrowRight, Star } from "lucide-react";
import { Link } from "react-router-dom";

/* ── Skeleton card for loading state ─────────── */
function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm animate-pulse">
      <div className="h-52 bg-slate-200" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-16 rounded bg-slate-200" />
        <div className="h-5 w-3/4 rounded bg-slate-200" />
        <div className="h-3 w-full rounded bg-slate-200" />
        <div className="h-3 w-2/3 rounded bg-slate-200" />
        <div className="flex justify-between items-center pt-2">
          <div className="h-6 w-20 rounded bg-slate-200" />
          <div className="h-8 w-16 rounded-lg bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function PopularProducts({ products, loading = false, onViewAll, onRent }) {
  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">

        {/* HEADER */}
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
            onClick={onViewAll}
            className="hidden items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800 sm:flex"
          >
            View all products
            <ArrowRight size={16} />
          </button>
        </div>

        {/* LOADING SKELETONS */}
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && products.length === 0 && (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-4xl mb-3">📦</p>
            <h3 className="text-lg font-bold text-slate-800">No products found</h3>
            <p className="mt-2 text-sm text-slate-500">Try a different product name or category.</p>
            <button onClick={onViewAll} className="mt-5 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition">
              Browse All
            </button>
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && products.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product.id || product._id}
                to={`/product/${product.id || product._id}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-52 overflow-hidden bg-slate-100">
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
                  <div className="mb-1.5 flex items-center gap-1">
                    <Star size={13} className="fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold text-slate-700">{product.rating || "4.8"}</span>
                    <span className="text-xs text-slate-400">({product.total_rentals || 0})</span>
                  </div>
                  <h4 className="line-clamp-1 text-base font-bold text-slate-900">{product.name}</h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{product.description}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <span className="text-xl font-bold text-slate-900">
                        ₹{Number(product.base_price_per_day || product.price || 0).toLocaleString()}
                      </span>
                      <span className="ml-1 text-xs text-slate-500">/ day</span>
                    </div>
                    <span className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition group-hover:bg-indigo-700">
                      Rent
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* View all button (mobile) */}
        {!loading && products.length > 0 && (
          <div className="mt-8 flex justify-center sm:hidden">
            <button onClick={onViewAll} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-bold text-white hover:bg-indigo-700 transition">
              View All Products <ArrowRight size={16} />
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
import { ArrowRight, Search } from "lucide-react";
import ProductCard from "./ProductCard";

export default function PopularProducts({
  products,
  onViewAll,
  onRent,
}) {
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

        {/* PRODUCTS */}

        {products.length === 0 ? (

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

            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onRent={onRent}
              />
            ))}

          </div>

        )}

      </div>
    </section>
  );
}
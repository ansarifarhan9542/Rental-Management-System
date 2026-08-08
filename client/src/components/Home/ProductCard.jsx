import {
  Heart,
  Star,
} from "lucide-react";

export default function ProductCard({ product, onRent }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* IMAGE */}

      <div className="relative h-52 overflow-hidden bg-slate-100">

        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          onError={(e) => {
            if (product.fallback) {
              e.currentTarget.src = product.fallback;
            }
          }}
        />

        {/* CATEGORY */}

        <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
          {product.category}
        </div>

        {/* FAVORITE */}

        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm transition hover:text-pink-500"
          aria-label={`Add ${product.name} to favorites`}
        >
          <Heart size={17} />
        </button>

      </div>

      {/* DETAILS */}

      <div className="p-4">

        {/* RATING */}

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

        {/* NAME */}

        <h3 className="mt-2 min-h-[40px] text-sm font-bold text-slate-800">
          {product.name}
        </h3>

        {/* PRICE */}

        <div className="mt-3 flex items-center justify-between">

          <p>
            <span className="font-extrabold text-indigo-700">
              ₹{product.price.toLocaleString("en-IN")}
            </span>

            <span className="text-xs text-slate-400">
              {" "}
              / day
            </span>
          </p>

        </div>

        {/* RENT BUTTON */}

        <button
          type="button"
          onClick={() => onRent(product)}
          className="mt-4 w-full rounded-lg border border-indigo-200 py-2.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
        >
          Rent Now →
        </button>

      </div>
    </div>
  );
}
import { ArrowRight } from "lucide-react";
import { categories } from "../../data/homeData";

export default function Categories({
  onCategoryClick,
  onViewAll,
}) {
  return (
    <section
      id="categories"
      className="bg-white py-16"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">

        {/* HEADER */}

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
            onClick={onViewAll}
            className="hidden items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800 sm:flex"
          >
            View all
            <ArrowRight size={16} />
          </button>

        </div>

        {/* CATEGORIES */}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">

          {categories.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                onClick={() =>
                  onCategoryClick(item.name)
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
  );
}
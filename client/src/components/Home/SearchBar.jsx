import {
  Search,
  CalendarDays,
  ChevronDown,
  Package,
} from "lucide-react";

export default function SearchBar({
  search = "",
  setSearch = () => {},
  startDate = "",
  setStartDate = () => {},
  endDate = "",
  setEndDate = () => {},
  category = "All Categories",
  setCategory = () => {},
  categories = [],
  today = "",
  formatDate = () => "",
  handleSearch = () => {},
  searchMessage = "",
}) {
  return (
    <div className="w-full">
      {/* SEARCH BAR */}

      <div className="grid grid-cols-1 gap-2 rounded-2xl bg-white p-2 shadow-xl md:grid-cols-2 lg:grid-cols-5">

        {/* SEARCH PRODUCT */}

        <div className="flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-slate-50">
          <Search
            size={20}
            className="shrink-0 text-slate-400"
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
            className="shrink-0 text-slate-400"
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
            className="shrink-0 text-slate-400"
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
            className="shrink-0 text-slate-400"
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
                }}
                className="w-full cursor-pointer appearance-none border-0 bg-transparent p-0 pr-5 text-sm font-medium text-slate-700 outline-none"
              >
                <option value="All Categories">
                  All Categories
                </option>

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
          type="button"
          onClick={handleSearch}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
        >
          <Search size={18} />

          Search
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {searchMessage && (
        <div className="px-4 pb-2 pt-3 text-sm font-medium text-red-500">
          {searchMessage}
        </div>
      )}
    </div>
  );
}
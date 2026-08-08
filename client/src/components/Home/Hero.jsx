import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import SearchBar from "./SearchBar";
import Benefits from "./Benefits";

export default function Hero() {
  const navigate = useNavigate();

  const handleImageError = (event, fallback) => {
    const img = event.currentTarget;

    if (img.dataset.fallbackUsed === "true") {
      return;
    }

    img.dataset.fallbackUsed = "true";
    img.src = fallback;
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-white via-indigo-50/50 to-pink-50">
      {/* Decorative background */}
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pink-200/30 blur-3xl" />

      <div className="mx-auto max-w-7xl px-5 pb-12 pt-14 lg:px-8 lg:pb-16 lg:pt-20">
        {/* =====================================================
            HERO CONTENT
        ===================================================== */}

        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* LEFT SIDE */}
          <div>
            {/* Badge */}
            <div className="mb-5 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">
              Premium rentals made simple
            </div>

            {/* Heading */}
            <h1 className="max-w-xl text-5xl font-black leading-tight tracking-tight text-indigo-950 sm:text-6xl">
              Rent Anything,
              <span className="block bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                Anytime.
              </span>
            </h1>

            {/* Description */}
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              From bikes and smartphones to cameras,
              laptops, tools and event equipment, find
              everything you need for every moment.
            </p>

            {/* Buttons */}
            <div className="mt-8 flex flex-wrap gap-4">
              {/* Browse Products */}
              <button
                onClick={() => navigate("/catalog")}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                Browse Products
                <ArrowRight size={18} />
              </button>

              {/* Explore Categories */}
              <a
                href="#categories"
                className="rounded-xl border border-indigo-200 bg-white px-6 py-3.5 font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                Explore Categories
              </a>
            </div>
          </div>

          {/* =====================================================
              RIGHT SIDE - HERO GRAPHIC
          ===================================================== */}

          <div className="relative hidden min-h-[390px] lg:block">
            {/* Background shape */}
            <div className="absolute right-12 top-4 h-56 w-56 rotate-3 rounded-[2rem] bg-indigo-100 shadow-xl" />

            {/* =================================================
                BIKE
            ================================================= */}

            <div className="absolute right-32 top-20 flex h-36 w-36 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=500&q=80"
                alt="Bike"
                className="h-full w-full object-cover"
                onError={(event) =>
                  handleImageError(
                    event,
                    "https://placehold.co/500x500/eef2ff/3730a3?text=Bike"
                  )
                }
              />
            </div>

            {/* =================================================
                SMARTPHONE
            ================================================= */}

            <div className="absolute right-0 top-32 flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl bg-pink-100 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=500&q=80"
                alt="Smartphone"
                className="h-full w-full object-cover"
                onError={(event) =>
                  handleImageError(
                    event,
                    "https://placehold.co/500x500/fdf2f8/be185d?text=Phone"
                  )
                }
              />
            </div>

            {/* =================================================
                LAPTOP
            ================================================= */}

            <div className="absolute bottom-4 right-32 flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl bg-purple-100 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=500&q=80"
                alt="Laptop"
                className="h-full w-full object-cover"
                onError={(event) =>
                  handleImageError(
                    event,
                    "https://placehold.co/500x500/eef2ff/3730a3?text=Laptop"
                  )
                }
              />
            </div>

            {/* =================================================
                CAMERA
            ================================================= */}

            <div className="absolute bottom-0 right-0 flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl bg-pink-100 shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80"
                alt="Camera"
                className="h-full w-full object-cover"
                onError={(event) =>
                  handleImageError(
                    event,
                    "https://placehold.co/500x500/fdf2f8/be185d?text=Camera"
                  )
                }
              />
            </div>
          </div>
        </div>

        {/* =====================================================
            SEARCH BAR COMPONENT
        ===================================================== */}

        <SearchBar />

        {/* =====================================================
            BENEFITS COMPONENT
        ===================================================== */}

        <Benefits />
      </div>
    </section>
  );
}
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      id="support"
      className="border-t border-slate-100 bg-slate-50"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-8">

        {/* BRAND */}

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

        {/* CATEGORIES */}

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

        {/* SUPPORT */}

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

        {/* CONTACT */}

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

      {/* COPYRIGHT */}

      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-400">
        © 2026 Rentify. All rights reserved.
      </div>
    </footer>
  );
}
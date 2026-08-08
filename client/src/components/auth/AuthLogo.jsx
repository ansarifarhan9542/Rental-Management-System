import { Link } from "react-router-dom";

export default function AuthLogo() {
  return (
    <Link to="/" className="flex items-center justify-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white shadow-lg shadow-indigo-200">
        R
      </div>

      <span className="text-2xl font-extrabold tracking-tight text-indigo-950">
        Rentify
      </span>
    </Link>
  );
}
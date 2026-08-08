import AuthLogo from "./AuthLogo";

export default function AuthLayout({
  title,
  description,
  children,
  footer,
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-indigo-50/50 to-pink-50">
      <div className="flex min-h-screen items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-8">
            <AuthLogo />
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xl shadow-indigo-100 sm:p-8">
            <div className="mb-7 text-center">
              <h1 className="text-2xl font-extrabold tracking-tight text-indigo-950 sm:text-3xl">
                {title}
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {description}
              </p>
            </div>

            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="mt-6 text-center text-sm text-slate-500">
              {footer}
            </div>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            © 2026 Rentify. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
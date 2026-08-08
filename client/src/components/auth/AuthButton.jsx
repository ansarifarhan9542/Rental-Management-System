export default function AuthButton({
  children,
  type = "submit",
  disabled = false,
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}
import { useState } from "react";
import { Link } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import AuthButton from "../../components/auth/AuthButton";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setError("");

    /*
      Password reset email will be connected
      to the backend later.
    */

    setSubmitted(true);
  };

  return (
    <AuthLayout
      title="Forgot Password?"
      description="Enter your email address and we'll help you reset your password."
      footer={
        <>
          Remember your password?{" "}
          <Link
            to="/login"
            className="font-bold text-indigo-600 hover:text-indigo-800"
          >
            Back to Sign In
          </Link>
        </>
      }
    >
      {submitted ? (
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
            ✓
          </div>

          <h2 className="mt-5 text-lg font-bold text-slate-800">
            Check your email
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            If an account exists for{" "}
            <span className="font-semibold text-slate-700">
              {email}
            </span>
            , you will receive password reset instructions.
          </p>

          <Link
            to="/login"
            className="mt-6 inline-block text-sm font-bold text-indigo-600 hover:text-indigo-800"
          >
            Return to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <AuthInput
            label="Email Address"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            autoComplete="email"
          />

          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </div>
          )}

          <AuthButton>Send Reset Link</AuthButton>
        </form>
      )}
    </AuthLayout>
  );
}

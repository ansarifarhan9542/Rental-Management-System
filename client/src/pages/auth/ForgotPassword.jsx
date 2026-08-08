import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldCheck, Clock, Headphones, ChevronRight, Lock } from 'lucide-react';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // TODO: call your authServices.js forgotPassword function here
      // await forgotPassword(email);
      await new Promise((r) => setTimeout(r, 700));
      setSent(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-5xl">
        <div className="grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-lg bg-white">
          {/* Left panel */}
          <div className="hidden md:flex flex-col justify-center p-12 bg-gradient-to-br from-purple-50 to-pink-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-pink-200 rounded-full blur-3xl opacity-40 -mr-20 -mt-20" />

            <div className="flex items-center gap-2 mb-8 relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-purple-400" />
              <span className="text-xl font-bold text-indigo-900">Rentify</span>
            </div>

            <h1 className="text-3xl font-bold text-indigo-950 mb-3 relative">
              Let's get you back <span className="text-pink-500">in no time!</span>
            </h1>
            <p className="text-gray-500 mb-8 relative">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            <div className="space-y-5 relative">
              {[
                [Mail, 'Quick & Easy', 'Reset your password in just a few clicks.'],
                [ShieldCheck, 'Secure & Safe', 'We ensure your account stays protected.'],
                [Clock, '24/7 Support', "Need help? We're here for you anytime."],
              ].map(([Icon, title, desc]) => (
                <div key={title} className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                    <Icon className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div>
                    <p className="font-semibold text-indigo-950 text-sm">{title}</p>
                    <p className="text-gray-500 text-sm">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Decorative product icons */}
            <div className="relative mt-10 h-40 hidden lg:block">
              <div className="absolute top-0 left-24 w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center text-2xl">📷</div>
              <div className="absolute top-8 left-2 w-12 h-12 rounded-xl bg-pink-100 flex items-center justify-center text-xl">🚁</div>
              <div className="absolute top-16 left-44 w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-xl">🔊</div>
              <div className="absolute top-24 left-16 w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center text-2xl">💻</div>
              <div className="absolute top-28 left-40 w-12 h-12 rounded-xl bg-pink-100 flex items-center justify-center text-xl">⛺</div>
            </div>
          </div>

          {/* Right panel — form */}
          <div className="p-8 md:p-12 flex flex-col justify-center">
            <div className="flex justify-center mb-5">
              <div className="relative w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center">
                <Mail className="w-8 h-8 text-indigo-500" />
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-pink-400 flex items-center justify-center">
                  <Lock className="w-3 h-3 text-white" />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-indigo-950 text-center">Forgot Password?</h2>
            <p className="text-gray-500 text-center text-sm mt-2 mb-6 max-w-xs mx-auto">
              No worries! Enter your email address and we'll send you a link to reset your password.
            </p>

            {error && (
              <p className="text-red-500 text-sm mb-3 text-center">{error}</p>
            )}

            {sent ? (
              <div className="bg-green-50 border border-green-100 text-green-700 text-sm rounded-lg px-4 py-3 text-center">
                A reset link has been sent to <span className="font-semibold">{email}</span>. Check your inbox.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Email Address</label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      required
                      className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-60"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            )}

            <div className="flex items-center gap-3 my-5">
              <div className="h-px bg-gray-200 flex-1" />
              <span className="text-xs text-gray-400">or</span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2.5 font-medium text-gray-700 hover:bg-gray-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            <p className="text-center text-sm text-gray-500 mt-6">
              Remember your password?{' '}
              <Link to="/login" className="text-pink-500 font-medium">
                Log in
              </Link>
            </p>
          </div>
        </div>

        {/* Support banner */}
        <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center justify-between max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="font-semibold text-indigo-950 text-sm">Still have questions?</p>
              <p className="text-gray-500 text-sm">Our support team is ready to help you.</p>
            </div>
          </div>
          <button className="flex items-center gap-1 text-indigo-700 font-medium text-sm border border-indigo-200 rounded-lg px-4 py-2 hover:bg-indigo-50 whitespace-nowrap">
            Contact Support <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
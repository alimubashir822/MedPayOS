"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy-950 p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-brand-900/35 to-navy-950/20" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">MedPayOS</span>
        </div>
        <div className="relative z-10 max-w-md">
          <h2 className="text-3xl font-black mb-4 leading-tight">
            Secure HIPAA-Compliant Recovery
          </h2>
          <p className="text-sm text-navy-450 leading-relaxed">
            Protecting your account security and medical billing data is our top priority. Follow the recovery prompts to securely reset your credentials.
          </p>
        </div>
        <div className="relative z-10 text-xs text-navy-500">
          &copy; 2026 MedPayOS. HIPAA Compliant Security.
        </div>
      </div>

      {/* Right panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white dark:bg-navy-900 transition-colors duration-200">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h1 className="text-2xl font-black text-navy-900 dark:text-white">Recover Credentials</h1>
            <p className="text-xs text-navy-450 mt-1">
              Provide your account email to receive a password reset link.
            </p>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Account Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-navy-450" />
                  <input
                    type="email"
                    id="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@organization.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-3 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-md active:scale-98"
              >
                Send Reset Link
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 rounded-xl border border-emerald-100/50 text-sm space-y-2">
              <p className="font-bold">Reset Request Dispatched</p>
              <p className="text-xs leading-relaxed">
                If the email address <strong>{email}</strong> is associated with an active clinic, a recovery instruction message has been dispatched to it.
              </p>
            </div>
          )}

          <div className="text-center pt-4 border-t border-navy-50 dark:border-navy-850">
            <Link
              href="/login"
              className="text-xs font-bold text-brand-650 hover:underline"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

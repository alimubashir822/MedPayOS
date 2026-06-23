"use client";

import { useActionState } from "react";
import { login, type AuthState } from "@/actions/auth";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Lock,
  Mail,
  Shield,
  Heart,
  TrendingUp,
} from "lucide-react";

export default function LoginPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    login,
    undefined
  );

  return (
    <div className="min-h-screen flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#0f766e] via-[#115e59] to-[#0f172a]">
        {/* Animated background shapes */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-teal-400/10 rounded-full blur-3xl animate-[pulse-soft_4s_ease-in-out_infinite]" />
          <div className="absolute bottom-40 right-20 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl animate-[pulse-soft_6s_ease-in-out_infinite_1s]" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-emerald-400/10 rounded-full blur-3xl animate-[pulse-soft_5s_ease-in-out_infinite_2s]" />
        </div>

        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center">
              <Activity className="w-6 h-6 text-teal-300" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              MedPayOS
            </span>
          </div>

          {/* Hero Content */}
          <div className="space-y-8">
            <div>
              <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
                AI-Powered Revenue
                <br />
                <span className="text-teal-300">Cycle Management</span>
              </h1>
              <p className="mt-4 text-lg text-white/70 max-w-md">
                Streamline claims, optimize payments, and maximize revenue with
                intelligent healthcare billing.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-2 gap-4 max-w-lg">
              {[
                {
                  icon: Shield,
                  label: "Claims Management",
                  desc: "End-to-end tracking",
                },
                {
                  icon: TrendingUp,
                  label: "Revenue Analytics",
                  desc: "AI-powered insights",
                },
                {
                  icon: Heart,
                  label: "Patient Billing",
                  desc: "Simplified payments",
                },
                {
                  icon: Lock,
                  label: "HIPAA Compliant",
                  desc: "Enterprise security",
                },
              ].map((feature) => (
                <div
                  key={feature.label}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10"
                >
                  <feature.icon className="w-5 h-5 text-teal-300 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-medium">{feature.label}</div>
                    <div className="text-xs text-white/50">{feature.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom quote */}
          <div className="text-white/40 text-sm">
            Trusted by 500+ healthcare providers nationwide
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-teal-700 flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">
              MedPayOS
            </span>
          </div>

          <div className="space-y-2 mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
            <p className="text-slate-500">
              Sign in to your account to continue
            </p>
          </div>

          {state?.message && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {state.message}
            </div>
          )}

          <form action={action} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-slate-700"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@clinic.com"
                  autoComplete="email"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                />
              </div>
              {state?.errors?.email && (
                <p className="text-xs text-red-500">{state.errors.email[0]}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <Link
                  href="/login"
                  className="text-xs text-teal-600 hover:text-teal-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                />
              </div>
              {state?.errors?.password && (
                <p className="text-xs text-red-500">
                  {state.errors.password[0]}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 text-white font-semibold hover:from-teal-800 hover:to-teal-700 transition-all shadow-lg shadow-teal-500/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {pending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-slate-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-teal-600 font-semibold hover:text-teal-700"
              >
                Create free account
              </Link>
            </p>
          </div>

          {/* Demo credentials */}
          <div className="mt-8 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-medium text-slate-500 mb-2">
              📋 Demo: Register a new account to get started with sample data
            </p>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-xs text-slate-400">
            <a
              href="https://www.medclinicx.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-teal-600 hover:underline transition-colors"
            >
              Healthcare system by Med Clinic X
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

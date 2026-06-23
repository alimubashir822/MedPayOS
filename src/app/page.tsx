"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Shield,
  TrendingUp,
  Brain,
  FileText,
  CreditCard,
  Building,
  CheckCircle,
} from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--background)] overflow-x-hidden selection:bg-teal-500 selection:text-white">
      {/* Premium Gradient Header */}
      <header className="sticky top-0 z-50 glass border-b border-navy-100/10 dark:border-navy-800/10 py-4 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-brand-700 to-brand-500 bg-clip-text text-transparent dark:from-brand-300 dark:to-brand-500">
              MedPayOS
            </span>
            <span className="block text-[10px] text-navy-500 tracking-wider font-semibold uppercase">
              RCM Platform
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-medium text-navy-600 hover:text-brand-600 transition-colors dark:text-navy-300 dark:hover:text-brand-400"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-all rounded-xl shadow-md hover:shadow-brand-600/20 active:scale-95"
          >
            Get Started
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Decorative background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/30 border border-brand-200/50 dark:border-brand-800/30 mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          <span className="text-xs font-semibold text-brand-700 dark:text-brand-300 uppercase tracking-wider">
            Next-Gen Revenue Cycle Intelligence
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-6xl font-extrabold text-navy-900 dark:text-white tracking-tight leading-[1.1] max-w-4xl"
        >
          Automate Claims, Payments, &{" "}
          <span className="bg-gradient-to-r from-brand-600 to-brand-400 bg-clip-text text-transparent">
            Healthcare Revenue
          </span>{" "}
          Workflows
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 text-lg md:text-xl text-navy-600 dark:text-navy-300 max-w-2xl leading-relaxed"
        >
          MedPayOS is an intelligent revenue cycle management operating system
          helping clinics reduce claim denials, accelerate patient payments, and
          maximize financial efficiency.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center w-full max-w-md"
        >
          <Link
            href="/register"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-brand-600 hover:bg-brand-700 transition-all rounded-xl shadow-lg shadow-brand-600/20 active:scale-98"
          >
            Start Free Account
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-navy-700 bg-white hover:bg-navy-50 border border-navy-200 transition-all rounded-xl shadow-sm dark:bg-navy-900 dark:text-navy-200 dark:border-navy-800 dark:hover:bg-navy-800/80 active:scale-98"
          >
            Demo Sign In
          </Link>
        </motion.div>

        {/* Floating dashboard elements illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-16 w-full max-w-5xl rounded-2xl border border-navy-200/60 bg-white p-2 shadow-2xl shadow-navy-200/50 dark:border-navy-800/50 dark:bg-navy-950 dark:shadow-none"
        >
          <div className="rounded-xl overflow-hidden bg-gradient-to-b from-navy-50 to-white dark:from-navy-900/40 dark:to-navy-950 border border-navy-100 dark:border-navy-900 p-6 md:p-8 text-left">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-navy-100 dark:border-navy-900 pb-6 mb-6">
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white">Active Revenue Performance</h3>
                <p className="text-sm text-navy-500">Live demonstration clinic metrics</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Normal Operations
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-white border border-navy-100 dark:bg-navy-900 dark:border-navy-800 shadow-sm">
                <span className="text-xs text-navy-500 uppercase tracking-wider font-semibold block mb-1">
                  Total Claims Approved
                </span>
                <span className="text-2xl md:text-3xl font-extrabold text-navy-900 dark:text-white">
                  94.2%
                </span>
                <div className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-medium">
                  <span>+1.8%</span> vs industry standard
                </div>
              </div>
              <div className="p-5 rounded-xl bg-white border border-navy-100 dark:bg-navy-900 dark:border-navy-800 shadow-sm">
                <span className="text-xs text-navy-500 uppercase tracking-wider font-semibold block mb-1">
                  Avg. Reimbursement Speed
                </span>
                <span className="text-2xl md:text-3xl font-extrabold text-navy-900 dark:text-white">
                  12.4 Days
                </span>
                <div className="mt-2 text-xs text-emerald-600 flex items-center gap-1 font-medium">
                  <span>-4.2 days</span> reduction in AR cycle
                </div>
              </div>
              <div className="p-5 rounded-xl bg-white border border-navy-100 dark:bg-navy-900 dark:border-navy-800 shadow-sm">
                <span className="text-xs text-navy-500 uppercase tracking-wider font-semibold block mb-1">
                  AI-Identified Leakages
                </span>
                <span className="text-2xl md:text-3xl font-extrabold text-brand-600 dark:text-brand-400">
                  $0.00
                </span>
                <div className="mt-2 text-xs text-navy-500 flex items-center gap-1">
                  All potential code errors auto-resolved
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 bg-navy-50 dark:bg-navy-950/40 px-6 md:px-12 border-y border-navy-100/50 dark:border-navy-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-navy-900 dark:text-white">
              Complete Revenue Cycle Management
            </h2>
            <p className="mt-4 text-navy-600 dark:text-navy-300">
              MedPayOS addresses every leak in your clinic's billing flow, from initial patient check-in to insurance payout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 shadow-sm hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition-all mb-6">
                <Brain className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">
                AI Claim Scrubbing
              </h3>
              <p className="text-sm text-navy-600 dark:text-navy-300 leading-relaxed">
                Scan billing codes automatically against up-to-date payer guidelines to resolve coding mismatches before submission.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 shadow-sm hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition-all mb-6">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">
                Claims & Invoices Tracker
              </h3>
              <p className="text-sm text-navy-600 dark:text-navy-300 leading-relaxed">
                Track insurance submissions, approvals, denials, and outstanding patient obligations in one unified real-time grid.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 shadow-sm hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition-all mb-6">
                <CreditCard className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">
                Patient Payments Portal
              </h3>
              <p className="text-sm text-navy-600 dark:text-navy-300 leading-relaxed">
                Send professional SMS/email invoice links that let patients pay online via credit cards or set up automated installment plans.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 shadow-sm hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition-all mb-6">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">
                Predictive Denial Analytics
              </h3>
              <p className="text-sm text-navy-600 dark:text-navy-300 leading-relaxed">
                Forecast denials using historical data and let AI suggest specific corrective actions to appeal denials with single-click drafts.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 shadow-sm hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition-all mb-6">
                <Building className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">
                Multi-Clinic Operations
              </h3>
              <p className="text-sm text-navy-600 dark:text-navy-300 leading-relaxed">
                Aggregate billing metrics from multiple clinic locations under a single organization account, with role-based access control.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 shadow-sm hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center text-brand-600 dark:text-brand-400 group-hover:bg-brand-600 group-hover:text-white transition-all mb-6">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900 dark:text-white mb-2">
                Enterprise HIPAA Security
              </h3>
              <p className="text-sm text-navy-600 dark:text-navy-300 leading-relaxed">
                Audit logs, encrypted sessions, strict role-based access control, and metadata compliance designed to secure protected health info.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-12 px-6 md:px-12 border-t border-navy-100/50 dark:border-navy-900/50 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-navy-500">
          <div>
            &copy; 2026 MedPayOS. All rights reserved. HIPAA Compliant RCM. •{" "}
            <a
              href="https://www.medclinicx.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand-600 dark:text-brand-400 hover:underline transition-colors"
            >
              Healthcare system by Med Clinic X
            </a>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-navy-800 dark:hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-navy-800 dark:hover:text-white transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-navy-800 dark:hover:text-white transition-colors">
              Security
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

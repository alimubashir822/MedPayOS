"use client";

import { useState } from "react";
import {
  TrendingUp,
  FolderHeart,
  FileCheck,
  CreditCard,
  Plus,
  ArrowUpRight,
  Lightbulb,
  AlertTriangle,
  Info,
  Calendar,
  Sparkles,
  Brain,
  Building,
  User,
  Stethoscope,
  Clock,
  ShieldAlert,
  ArrowRight,
  Sliders,
  DollarSign,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { DashboardCharts } from "./dashboard-charts";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DashboardWrapperProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    organizationId?: string;
  };
  clinics: { id: string; name: string }[];
  recentClaims: any[];
  revenueTrend: any[];
  claimStatus: any[];
  totalRevenue: number;
  totalClaims: number;
  approvalRate: number;
  outstandingBalance: number;
  submittedClaims: number;
}

export function DashboardWrapper({
  user,
  clinics,
  recentClaims,
  revenueTrend,
  claimStatus,
  totalRevenue,
  totalClaims,
  approvalRate,
  outstandingBalance,
  submittedClaims,
}: DashboardWrapperProps) {
  // Determine default active role
  const initialRole =
    user.role === "OWNER"
      ? "owner"
      : user.role === "PROVIDER"
      ? "provider"
      : user.role === "PATIENT"
      ? "patient"
      : "billing";

  const [activeRole, setActiveRole] = useState<"owner" | "billing" | "provider" | "patient">(
    initialRole as any
  );

  // States for Provider AI Coding Assistant
  const [clinicalNote, setClinicalNote] = useState("");
  const [codingSuggestions, setCodingSuggestions] = useState<any | null>(null);
  const [isCodingLoading, setIsCodingLoading] = useState(false);

  // States for Patient Payment Calculator
  const [monthlyTarget, setMonthlyTarget] = useState(50);
  const [installmentActive, setInstallmentActive] = useState(false);

  // Trigger Coding Assistant Mock Calculation
  const handleAnalyzeNotes = () => {
    if (!clinicalNote.trim()) return;
    setIsCodingLoading(true);
    setTimeout(() => {
      const noteLower = clinicalNote.toLowerCase();
      if (noteLower.includes("diabetes") || noteLower.includes("sugar")) {
        setCodingSuggestions({
          cpt: [
            { code: "99213", desc: "Outpatient Visit (15 mins)", fee: 145 },
            { code: "36415", desc: "Venipuncture / Blood Draw", fee: 25 },
          ],
          icd: [
            { code: "E11.9", desc: "Type 2 diabetes mellitus without complications" },
            { code: "R73.09", desc: "Other abnormal glucose tolerance" },
          ],
          warnings: ["Add most recent HbA1c test readings to clinical summary files to support diagnostic coding."],
        });
      } else if (noteLower.includes("hypertension") || noteLower.includes("blood pressure") || noteLower.includes("cardio")) {
        setCodingSuggestions({
          cpt: [
            { code: "99214", desc: "Outpatient Visit (25 mins)", fee: 195 },
            { code: "93000", desc: "Electrocardiogram (ECG) evaluation", fee: 85 },
          ],
          icd: [
            { code: "I10", desc: "Essential (primary) hypertension" },
            { code: "R03.0", desc: "Elevated blood pressure reading without diagnosis" },
          ],
          warnings: [
            "Document patient's seated blood pressure level and note average readings to validate ICD-10 I10 eligibility.",
          ],
        });
      } else {
        setCodingSuggestions({
          cpt: [{ code: "99213", desc: "Standard Clinic Office Encounter", fee: 130 }],
          icd: [{ code: "Z00.00", desc: "Encounter for general adult medical examination" }],
          warnings: ["Enter more specific symptoms or diagnosis reasons to discover optimal ICD billing compliance codes."],
        });
      }
      setIsCodingLoading(false);
    }, 1200);
  };

  // Mock 60 Days Forecast for Owners
  const forecastData = [
    { name: "Jul 05", expected: 120000, risk: 10000 },
    { name: "Jul 15", expected: 180000, risk: 25000 },
    { name: "Jul 25", expected: 260000, risk: 15000 },
    { name: "Aug 05", expected: 450000, risk: 30000 },
    { name: "Aug 15", expected: 620000, risk: 45000 },
    { name: "Aug 25", expected: 800000, risk: 75000 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Section with Clinic Title & Role Selector */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 bg-brand-100 dark:bg-brand-950/40 text-brand-850 dark:text-brand-300 rounded-lg flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-brand-600" />
              AI RCM Operating System Active
            </span>
            <span className="text-[10px] font-bold px-2 py-1 bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 rounded-lg border border-teal-200/10">
              HIPAA Compliant
            </span>
          </div>
          <h1 className="text-2xl font-black text-navy-900 dark:text-white mt-2">
            MedPayOS Command Portal
          </h1>
          <p className="text-navy-500 dark:text-navy-450 text-xs mt-0.5">
            Switch experiences dynamically below to audit or configure different roles in the clinic billing hierarchy.
          </p>
        </div>

        {/* Dynamic Role Selection Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-navy-50 dark:bg-navy-950/60 rounded-xl border border-navy-100 dark:border-navy-850">
          <button
            onClick={() => setActiveRole("owner")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeRole === "owner"
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/15"
                : "text-navy-500 hover:text-navy-900 dark:hover:text-white hover:bg-navy-100 dark:hover:bg-navy-900"
            }`}
          >
            Clinic Owner
          </button>
          <button
            onClick={() => setActiveRole("billing")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeRole === "billing"
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/15"
                : "text-navy-500 hover:text-navy-900 dark:hover:text-white hover:bg-navy-100 dark:hover:bg-navy-900"
            }`}
          >
            Billing Team
          </button>
          <button
            onClick={() => setActiveRole("provider")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeRole === "provider"
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/15"
                : "text-navy-500 hover:text-navy-900 dark:hover:text-white hover:bg-navy-100 dark:hover:bg-navy-900"
            }`}
          >
            Practitioner / Provider
          </button>
          <button
            onClick={() => setActiveRole("patient")}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeRole === "patient"
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/15"
                : "text-navy-500 hover:text-navy-900 dark:hover:text-white hover:bg-navy-100 dark:hover:bg-navy-900"
            }`}
          >
            Patient Portal
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 1. CLINIC OWNER DASHBOARD */}
      {/* ------------------------------------------------------------- */}
      {activeRole === "owner" && (
        <div className="space-y-6">
          {/* OWNER KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm card-gradient flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Financial Health</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-navy-900 dark:text-white">92 / 100</h3>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-1">
                  ✓ High Clearance Rate <span className="text-navy-400 font-normal">this month</span>
                </span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Monthly Revenue</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-brand-650">$450,000</h3>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-1">
                  +12.4% <span className="text-navy-400 font-normal">vs last month</span>
                </span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Outstanding AR Balance</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-navy-900 dark:text-white">$35,000</h3>
                <span className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5 mt-1">
                  ⚠ 8 accounts overdue &gt; 30d
                </span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Claim Success Rate</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-emerald-600">96.2%</h3>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 mt-1">
                  +2.1% <span className="text-navy-400 font-normal">vs regional average</span>
                </span>
              </div>
            </div>
          </div>

          {/* AI Financial Summary */}
          <div className="p-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white rounded-2xl border border-navy-850 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 blur-2xl rounded-full" />
            <div className="flex items-center gap-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-3">
              <Brain className="w-4 h-4" /> AI Revenue Summary
            </div>
            <h4 className="text-lg font-bold mb-2">Clinic collections increased by 8% this week</h4>
            <p className="text-xs text-navy-300 leading-relaxed max-w-3xl">
              <strong>Primary Reason:</strong> Higher pre-scrub claim approval rates after coding updates. 
              <strong>Outstanding Risk Alert:</strong> 15 submitted cardiology claims are at risk of minor delays due to missing primary pre-authorization codes on file.
            </p>
            <div className="mt-4 p-3.5 bg-brand-950/40 border border-brand-800/20 rounded-xl flex items-center justify-between text-xs max-w-3xl">
              <div className="flex items-center gap-2 text-brand-200">
                <Lightbulb className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>AI Recommendation: Improve insurance follow-up to recover **$12,000** in aged cardiology claims.</span>
              </div>
              <Link href="/analytics" className="text-brand-400 hover:text-brand-300 font-bold inline-flex items-center gap-0.5">
                Optimize <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Forecast and Location Tree Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 60 Days Forecast */}
            <div className="lg:col-span-2 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-navy-900 dark:text-white">Next 60 Days Forecast</h3>
                  <p className="text-xs text-navy-450">Collections projection models vs delayed claim risks</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-navy-450 uppercase block font-semibold">Expected Revenue</span>
                  <span className="text-xl font-black text-brand-650">$800,000</span>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecastData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorExpected" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f766e" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-navy-800/40" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                        borderColor: "#e2e8f0",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="expected"
                      stroke="#0f766e"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorExpected)"
                      name="Expected ($)"
                    />
                    <Area
                      type="monotone"
                      dataKey="risk"
                      stroke="#ef4444"
                      strokeWidth={1.5}
                      fillOpacity={1}
                      fill="url(#colorRisk)"
                      name="Delay Risk ($)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs bg-navy-50/50 dark:bg-navy-950/20 p-3 rounded-xl">
                <span className="text-navy-500 font-semibold">Delay risk is calculated at **9.3%** based on outstanding payer rules.</span>
                <span className="font-extrabold text-destructive">$75,000 Potential Delay</span>
              </div>
            </div>

            {/* Multi-Location Healthcare Management */}
            <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                  <Building className="w-5 h-5 text-brand-600" /> Multi-Location Org Tree
                </h3>
                <p className="text-xs text-navy-450 mt-1">Configure and manage health groups</p>
                
                <div className="mt-6 space-y-4">
                  {/* Parent */}
                  <div className="p-3.5 rounded-xl border border-brand-500/20 bg-brand-500/5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
                      H
                    </div>
                    <div>
                      <span className="font-extrabold text-xs text-navy-950 dark:text-white uppercase tracking-wide block">
                        MedPayOS Health Corp (HQ)
                      </span>
                      <span className="text-[10px] text-navy-500">3 active sites enrolled</span>
                    </div>
                  </div>

                  {/* Branches */}
                  <div className="pl-6 border-l-2 border-navy-100 dark:border-navy-850 space-y-3">
                    <div className="p-3 rounded-xl border border-navy-100 dark:border-navy-800 flex justify-between items-center hover:bg-navy-50/50 dark:hover:bg-navy-950/20 transition-all text-xs">
                      <div>
                        <span className="font-bold text-navy-900 dark:text-white">Hospital A (Main Campus)</span>
                        <p className="text-[10px] text-navy-450 mt-0.5">Rev: $250k | Claims rate: 97%</p>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    </div>

                    <div className="p-3 rounded-xl border border-navy-100 dark:border-navy-800 flex justify-between items-center hover:bg-navy-50/50 dark:hover:bg-navy-950/20 transition-all text-xs">
                      <div>
                        <span className="font-bold text-navy-900 dark:text-white">Clinic B (Northside Center)</span>
                        <p className="text-[10px] text-navy-450 mt-0.5">Rev: $120k | Claims rate: 95%</p>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    </div>

                    <div className="p-3 rounded-xl border border-navy-100 dark:border-navy-800 flex justify-between items-center hover:bg-navy-50/50 dark:hover:bg-navy-950/20 transition-all text-xs">
                      <div>
                        <span className="font-bold text-navy-900 dark:text-white">Dental Center C (Southside)</span>
                        <p className="text-[10px] text-navy-450 mt-0.5">Rev: $80k | Claims rate: 93%</p>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                    </div>
                  </div>
                </div>
              </div>

              <button className="w-full mt-4 py-2.5 text-xs font-bold text-brand-650 hover:bg-brand-50 dark:hover:bg-brand-950/20 border border-brand-200 dark:border-brand-900/50 rounded-xl transition-all">
                Add Clinic Location
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. BILLING TEAM DASHBOARD */}
      {/* ------------------------------------------------------------- */}
      {activeRole === "billing" && (
        <div className="space-y-6">
          {/* BILLING TEAM KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Pending Submissions</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-navy-900 dark:text-white">48</h3>
                <span className="text-[10px] text-navy-400 block mt-1">Awaiting batch billing upload</span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Active Denial Actions</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-destructive">12</h3>
                <span className="text-[10px] text-destructive font-semibold block mt-1">High priority coding issues</span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Pending Follow-ups</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-navy-900 dark:text-white">25</h3>
                <span className="text-[10px] text-navy-400 block mt-1">Outstanding clinical reviews</span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Audited Success Score</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-emerald-600">94.8%</h3>
                <span className="text-[10px] text-emerald-600 font-bold block mt-1">Passing pre-scrub audit validation</span>
              </div>
            </div>
          </div>

          {/* Denial Management Center & Scrubber Board */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Denial Management Center */}
            <div className="lg:col-span-2 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                    <Brain className="w-5 h-5 text-brand-600 animate-pulse" /> AI Denial Management Center
                  </h3>
                  <p className="text-xs text-navy-450">Recover collections and resolve rejected invoices</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-navy-450 block font-semibold">Total Denials</span>
                  <span className="text-lg font-black text-destructive">$42,000</span>
                </div>
              </div>

              {/* Recovery causes breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="p-3.5 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-100/50 dark:border-navy-850 rounded-xl">
                  <span className="text-[10px] font-bold text-navy-400 uppercase tracking-wide">Coding Mismatch</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-lg font-extrabold text-navy-900 dark:text-white">45%</span>
                    <span className="text-[10px] text-destructive font-bold">High Risk</span>
                  </div>
                </div>

                <div className="p-3.5 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-100/50 dark:border-navy-850 rounded-xl">
                  <span className="text-[10px] font-bold text-navy-400 uppercase tracking-wide">Missing Notes</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-lg font-extrabold text-navy-900 dark:text-white">30%</span>
                    <span className="text-[10px] text-warning font-bold">Medium</span>
                  </div>
                </div>

                <div className="p-3.5 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-100/50 dark:border-navy-850 rounded-xl">
                  <span className="text-[10px] font-bold text-navy-400 uppercase tracking-wide">Pre-Auth Required</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-lg font-extrabold text-navy-900 dark:text-white">25%</span>
                    <span className="text-[10px] text-navy-500 font-bold">Low Risk</span>
                  </div>
                </div>
              </div>

              {/* AI Recovery Plan */}
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/10 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>AI Recovery Plan: **12 claims** are ready for auto-resubmission with compliant notes.</span>
                </div>
                <Link href="/denials" className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold shadow-sm transition-colors">
                  Open Appeals Center
                </Link>
              </div>
            </div>

            {/* Scrubber Task Board */}
            <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                  <Sliders className="w-5 h-5 text-brand-600" /> Scrubber Task Board
                </h3>
                <p className="text-xs text-navy-450 mt-1">Triage and assign billing blockers</p>

                <div className="mt-6 space-y-3">
                  <div className="p-3 rounded-xl border border-navy-100 dark:border-navy-800/80 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-navy-900 dark:text-white">Fix Claim #CL10028</span>
                      <p className="text-[10px] text-navy-450 mt-0.5">Assign: Billing Staff • High Priority</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400 text-[10px] font-bold uppercase">
                      Notes missing
                    </span>
                  </div>

                  <div className="p-3 rounded-xl border border-navy-100 dark:border-navy-800/80 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-navy-900 dark:text-white">Follow Up INV-2426-1008</span>
                      <p className="text-[10px] text-navy-450 mt-0.5">Assign: Receptionist • Medium Priority</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400 text-[10px] font-bold uppercase">
                      Overdue
                    </span>
                  </div>
                </div>
              </div>

              <Link href="/claims" className="w-full mt-4 py-2.5 text-center text-xs font-bold text-navy-700 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-850 border border-navy-200 dark:border-navy-800 rounded-xl transition-all block">
                Manage Claims Queue
              </Link>
            </div>
          </div>

          {/* Workflow Automation Logs */}
          <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm">
            <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5 border-b border-navy-100 dark:border-navy-800 pb-3">
              <Calendar className="w-5 h-5 text-brand-600" /> Workflow Automation Engine Logs
            </h3>
            
            <div className="mt-4 space-y-4">
              <div className="flex items-start gap-3 p-3.5 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-100/50 dark:border-navy-850 rounded-xl text-xs">
                <Clock className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-navy-900 dark:text-white">Trigger: Claim Status Updated to "DENIED" (Claim #CL10023)</span>
                    <span className="text-[10px] text-navy-400">10:48 AM Today</span>
                  </div>
                  <p className="text-navy-500 leading-relaxed">
                    Actions Executed: ✓ Created Scrubber Task for Billing Staff; ✓ Dispatched HIPAA compliant alert notification to Clinic Manager; ✓ Queued 14-day insurance appeal check deadline.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-100/50 dark:border-navy-850 rounded-xl text-xs">
                <Clock className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-navy-900 dark:text-white">Trigger: Patient Invoice Aging &gt; 45 Days (Invoice #INV-2426-1002)</span>
                    <span className="text-[10px] text-navy-450">Yesterday 04:30 PM</span>
                  </div>
                  <p className="text-navy-500 leading-relaxed">
                    Actions Executed: ✓ Dispatched automated payment plan reminder; ✓ Logged "Patient Responsibility Follow-up" note; ✓ Dispatched SMS payment notification alert.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. PROVIDER DASHBOARD */}
      {/* ------------------------------------------------------------- */}
      {activeRole === "provider" && (
        <div className="space-y-6">
          {/* PROVIDER KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Today's Visits</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-navy-900 dark:text-white">18 / 20</h3>
                <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ 18 Encounters completed</span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Encounter Documentation</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-amber-500">16 / 18</h3>
                <span className="text-[10px] text-amber-600 font-bold block mt-1">⚠ 2 Missing clinical chart files</span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Billed Revenue Generated</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-brand-650">$4,850</h3>
                <span className="text-[10px] text-teal-600 font-bold block mt-1">✓ Est. collections clearing this week</span>
              </div>
            </div>
          </div>

          {/* Visits & AI Coding Assistant Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Visit Details Table */}
            <div className="lg:col-span-1 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm">
              <h3 className="text-base font-bold text-navy-900 dark:text-white mb-4">Visits & Documentation</h3>
              
              <div className="space-y-3.5">
                <div className="p-3 bg-navy-50/30 dark:bg-navy-950/20 border border-navy-100 dark:border-navy-850 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-navy-900 dark:text-white">Sarah Williams</span>
                    <p className="text-[10px] text-navy-450 mt-0.5">Comprehensive Exam • CPT 99214</p>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 text-[10px] font-bold uppercase rounded">
                    Complete
                  </span>
                </div>

                <div className="p-3 bg-navy-50/30 dark:bg-navy-950/20 border border-navy-100 dark:border-navy-850 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-navy-900 dark:text-white">John Smith</span>
                    <p className="text-[10px] text-navy-450 mt-0.5">Office Visit • CPT 99213</p>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 text-[10px] font-bold uppercase rounded">
                    Complete
                  </span>
                </div>

                <div className="p-3 bg-red-50/30 dark:bg-red-950/20 border border-red-200/10 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-navy-900 dark:text-white">Robert Davis</span>
                    <p className="text-[10px] text-navy-450 mt-0.5">ECG Evaluation • Est. $320</p>
                  </div>
                  <span className="px-2 py-0.5 bg-red-100 text-red-850 dark:bg-red-950/20 dark:text-red-400 text-[10px] font-bold uppercase rounded flex items-center gap-0.5">
                    <ShieldAlert className="w-3 h-3 text-red-600" /> Notes Missing
                  </span>
                </div>
              </div>
            </div>

            {/* AI Coding Assistant Simulator */}
            <div className="lg:col-span-2 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                  <Brain className="w-5 h-5 text-brand-600 animate-pulse" /> AI Coding Assistant (Pre-scrubbing)
                </h3>
                <p className="text-xs text-navy-450 mt-1">
                  Type clinical notes below to discover ICD-10 diagnoses and compliant procedure codes.
                </p>

                {/* Input area */}
                <div className="mt-4 space-y-3">
                  <textarea
                    value={clinicalNote}
                    onChange={(e) => setClinicalNote(e.target.value)}
                    placeholder="E.g., Patient presented for follow-up visit regarding essential hypertension. Measured high blood pressure of 145/95, performed a diagnostic ECG."
                    className="w-full h-24 p-3 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-150 dark:border-navy-800 rounded-xl text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all resize-none text-navy-900 dark:text-white"
                  />
                  
                  {/* Suggest buttons */}
                  <div className="flex gap-2 justify-between items-center">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setClinicalNote("Follow-up visit for diabetes mellitus and blood sugar management. Patient reports minor neuropathy.");
                        }}
                        className="px-2.5 py-1.5 bg-navy-50 dark:bg-navy-800 hover:bg-navy-100 text-[10px] font-bold rounded-lg text-navy-700 dark:text-navy-300"
                      >
                        Sample Note A (Diabetes)
                      </button>
                      <button
                        onClick={() => {
                          setClinicalNote("Cardiology consult regarding blood pressure spikes. Formulated treatment plan for essential hypertension.");
                        }}
                        className="px-2.5 py-1.5 bg-navy-50 dark:bg-navy-800 hover:bg-navy-100 text-[10px] font-bold rounded-lg text-navy-700 dark:text-navy-300"
                      >
                        Sample Note B (Hypertension)
                      </button>
                    </div>

                    <button
                      onClick={handleAnalyzeNotes}
                      className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95"
                    >
                      Suggest Codes
                    </button>
                  </div>
                </div>

                {/* Loading state */}
                {isCodingLoading && (
                  <div className="mt-4 p-4 border border-navy-100 dark:border-navy-800 rounded-xl flex items-center justify-center gap-2 text-xs text-navy-450">
                    <Sparkles className="w-4 h-4 text-brand-600 animate-spin" /> Suggesting codes compliance checklist...
                  </div>
                )}

                {/* Suggestions Output */}
                {codingSuggestions && !isCodingLoading && (
                  <div className="mt-4 p-4 bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200/10 rounded-xl space-y-4 text-xs">
                    {/* CPT Codes */}
                    <div>
                      <span className="font-bold text-[10px] text-brand-700 uppercase tracking-wide block mb-1.5">Suggested CPT Procedures</span>
                      <div className="space-y-2">
                        {codingSuggestions.cpt.map((cpt: any) => (
                          <div key={cpt.code} className="flex justify-between items-center border-b border-brand-200/10 pb-1.5">
                            <span className="font-mono bg-brand-100 dark:bg-brand-900/50 text-brand-850 dark:text-brand-300 px-2 py-0.5 rounded text-[10px] font-extrabold">
                              {cpt.code}
                            </span>
                            <span className="text-navy-650 dark:text-navy-300 font-medium ml-2 flex-1">{cpt.desc}</span>
                            <span className="font-bold text-navy-900 dark:text-white">{formatCurrency(cpt.fee)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ICD-10 Codes */}
                    <div>
                      <span className="font-bold text-[10px] text-brand-700 uppercase tracking-wide block mb-1.5">Suggested ICD-10 Diagnoses</span>
                      <div className="space-y-2">
                        {codingSuggestions.icd.map((icd: any) => (
                          <div key={icd.code} className="flex justify-between items-center border-b border-brand-200/10 pb-1.5">
                            <span className="font-mono bg-teal-100 dark:bg-teal-950/50 text-teal-800 dark:text-teal-400 px-2 py-0.5 rounded text-[10px] font-extrabold">
                              {icd.code}
                            </span>
                            <span className="text-navy-650 dark:text-navy-300 font-medium ml-2 flex-1">{icd.desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Warnings */}
                    {codingSuggestions.warnings.length > 0 && (
                      <div className="p-3 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-400 rounded-lg border border-amber-100/50 flex gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block mb-0.5">Documentation Alert Checklist</span>
                          <p className="text-[11px] leading-relaxed">{codingSuggestions.warnings[0]}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. PATIENT BILLING PORTAL */}
      {/* ------------------------------------------------------------- */}
      {activeRole === "patient" && (
        <div className="space-y-6">
          {/* PATIENT PORTAL KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Insurance Coverage</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-navy-900 dark:text-white">$1,200.00</h3>
                <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ Approved and paid by Aetna</span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Patient Balance Responsibility</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-brand-650">$350.00</h3>
                <span className="text-[10px] text-amber-600 font-bold block mt-1">⚠ Unpaid balance from March visit</span>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
              <span className="text-[10px] font-bold text-navy-450 uppercase tracking-wider">Payment Plans Available</span>
              <div className="mt-3">
                <h3 className="text-3xl font-black text-emerald-600">Yes</h3>
                <span className="text-[10px] text-emerald-600 font-bold block mt-1">✓ 0% Interest installment offers</span>
              </div>
            </div>
          </div>

          {/* Calculator and Payment forms */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Installment Plan Calculator */}
            <div className="lg:col-span-2 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                  <Sliders className="w-5 h-5 text-brand-600" /> Interactive Payment Plan Calculator
                </h3>
                <p className="text-xs text-navy-450 mt-1">
                  Configure custom monthly installments to fit your financial budget (0% APR).
                </p>

                <div className="mt-6 space-y-6">
                  {/* Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-navy-500">Target Monthly Installment:</span>
                      <span className="text-brand-650 font-black">{formatCurrency(monthlyTarget)} / Month</span>
                    </div>
                    <input
                      type="range"
                      min={25}
                      max={150}
                      step={5}
                      value={monthlyTarget}
                      onChange={(e) => setMonthlyTarget(Number(e.target.value))}
                      disabled={installmentActive}
                      className="w-full h-2 bg-navy-100 rounded-lg appearance-none cursor-pointer accent-brand-600"
                    />
                    <div className="flex justify-between text-[10px] text-navy-450">
                      <span>$25/mo</span>
                      <span>$150/mo</span>
                    </div>
                  </div>

                  {/* Projections */}
                  <div className="p-4 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-100 dark:border-navy-850 rounded-xl grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-navy-400 block mb-0.5">Plan Duration:</span>
                      <span className="font-black text-navy-900 dark:text-white text-base">
                        {Math.ceil(350 / monthlyTarget)} Months
                      </span>
                    </div>
                    <div>
                      <span className="text-navy-400 block mb-0.5">Interest & Fees:</span>
                      <span className="font-black text-emerald-600 text-base">$0.00 (0% APR)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-navy-100 dark:border-navy-800 pt-4">
                {installmentActive ? (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 rounded-xl text-xs font-semibold flex items-center justify-between w-full">
                    <span>✓ Installment Plan Active: **{formatCurrency(monthlyTarget)}/month** for **{Math.ceil(350 / monthlyTarget)} months**</span>
                    <button
                      onClick={() => setInstallmentActive(false)}
                      className="text-red-650 hover:underline font-extrabold ml-4"
                    >
                      Cancel Plan
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setInstallmentActive(true)}
                    className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition-all active:scale-95"
                  >
                    Activate Custom Installment Plan
                  </button>
                )}
              </div>
            </div>

            {/* Quick Pay / Billing Transparency */}
            <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
                  <CreditCard className="w-5 h-5 text-brand-600" /> Patient Responsibility Ledger
                </h3>
                <p className="text-xs text-navy-450 mt-1">Itemized patient bill details</p>

                <div className="mt-6 space-y-3.5 border-b border-navy-100 dark:border-navy-800 pb-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-navy-600 dark:text-navy-300">Office Encounter (CPT 99213)</span>
                    <span className="font-bold text-navy-900 dark:text-white">$180.00</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-navy-600 dark:text-navy-300">Comprehensive Exam (CPT 99214)</span>
                    <span className="font-bold text-navy-900 dark:text-white">$250.00</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-navy-600 dark:text-navy-300">Insurance Paid Coverage (80%):</span>
                    <span className="font-bold text-emerald-600">-$344.00</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-black border-t border-navy-100 dark:border-navy-850 pt-2.5">
                    <span className="text-navy-900 dark:text-white">Your Outstanding Balance:</span>
                    <span className="text-brand-650 text-base">$350.00</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mt-4">
                <button
                  onClick={() => alert("Quick pay processed successfully!")}
                  className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md transition-all text-center block"
                >
                  Pay Balance In Full ($350.00)
                </button>
                <span className="text-[10px] text-navy-450 text-center block">
                  Secure transactions powered by MedPayOS Billing & Stripe.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. DEFAULT BASE SUBMISSIONS TABLE */}
      {/* ------------------------------------------------------------- */}
      {activeRole === "billing" && (
        <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-navy-900 dark:text-white">Recent Claim Submissions</h3>
              <p className="text-xs text-navy-450">Active insurance claims currently processing in the workflow</p>
            </div>
            <Link
              href="/claims"
              className="text-xs font-semibold text-brand-650 hover:text-brand-700 hover:underline flex items-center gap-0.5"
            >
              View All Claims <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-semibold text-xs uppercase">
                  <th className="py-3">Claim #</th>
                  <th className="py-3">Patient</th>
                  <th className="py-3">Provider</th>
                  <th className="py-3">Amount</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50 dark:divide-navy-800/40">
                {recentClaims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-navy-50/50 dark:hover:bg-navy-800/10 transition-colors">
                    <td className="py-3.5 font-semibold text-navy-950 dark:text-white">
                      <Link href={`/claims/${claim.id}`} className="hover:text-brand-650 hover:underline">
                        {claim.claimNumber}
                      </Link>
                    </td>
                    <td className="py-3.5 text-navy-700 dark:text-navy-300">
                      {claim.patient.firstName} {claim.patient.lastName}
                    </td>
                    <td className="py-3.5 text-navy-600 dark:text-navy-400 text-xs">
                      Dr. {claim.provider.firstName} {claim.provider.lastName}
                    </td>
                    <td className="py-3.5 font-bold text-navy-950 dark:text-white">
                      {formatCurrency(claim.amount)}
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStatusColor(claim.status)}`}>
                        {claim.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right text-navy-500 text-xs">
                      {new Date(claim.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Render base charts panel if owner */}
      {activeRole === "owner" && (
        <DashboardCharts revenueTrend={revenueTrend} claimStatus={claimStatus} />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  Building2,
  Sliders,
  Lock,
  Cable,
  CheckCircle,
  HelpCircle,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Database,
  Search,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface SettingsWrapperProps {
  clinicName: string;
  userName: string;
  userEmail: string;
  userRole: string;
}

export function SettingsWrapper({
  clinicName,
  userName,
  userEmail,
  userRole,
}: SettingsWrapperProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "billing" | "security" | "integrations">("profile");

  // State for Integrations
  const [integrations, setIntegrations] = useState({
    epic: true,
    stripe: true,
    quickbooks: false,
    twilio: false,
  });

  const toggleIntegration = (key: keyof typeof integrations) => {
    setIntegrations((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Mock HIPAA logs
  const auditLogs = [
    {
      id: "log-1",
      user: "Billing Staff (John Doe)",
      action: "Edited Patient Invoice Responsibility",
      entity: "INV-2426-1008",
      ipAddress: "192.168.1.45",
      time: "10:45 AM Today",
    },
    {
      id: "log-2",
      user: "Dr. Sarah Johnson",
      action: "Signed clinical note & encounter checklist",
      entity: "Patient Sarah Williams (Enc-902)",
      ipAddress: "192.168.1.12",
      time: "09:15 AM Today",
    },
    {
      id: "log-3",
      user: "Billing Manager (HQ)",
      action: "Submitted pre-scrubbed Claim to Aetna",
      entity: "Claim CL10023",
      ipAddress: "192.168.1.18",
      time: "08:30 AM Today",
    },
    {
      id: "log-4",
      user: "Clinic Admin",
      action: "Authorized Multi-Location org access",
      entity: "Northside Center Office",
      ipAddress: "10.0.4.150",
      time: "Yesterday 04:12 PM",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Left Column Settings Tabs */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-4 shadow-sm space-y-1">
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-left rounded-xl transition-all ${
              activeTab === "profile"
                ? "bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-350"
                : "hover:bg-navy-50 dark:hover:bg-navy-800 text-navy-600 dark:text-navy-450"
            }`}
          >
            <Building2 className="w-4 h-4" /> Clinic Profile
          </button>
          <button
            onClick={() => setActiveTab("billing")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-left rounded-xl transition-all ${
              activeTab === "billing"
                ? "bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-350"
                : "hover:bg-navy-50 dark:hover:bg-navy-800 text-navy-600 dark:text-navy-450"
            }`}
          >
            <Sliders className="w-4 h-4" /> Billing Preferences
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-left rounded-xl transition-all ${
              activeTab === "security"
                ? "bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-350"
                : "hover:bg-navy-50 dark:hover:bg-navy-800 text-navy-600 dark:text-navy-450"
            }`}
          >
            <Lock className="w-4 h-4" /> HIPAA Security Logs
          </button>
          <button
            onClick={() => setActiveTab("integrations")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold text-left rounded-xl transition-all ${
              activeTab === "integrations"
                ? "bg-brand-50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-350"
                : "hover:bg-navy-50 dark:hover:bg-navy-800 text-navy-600 dark:text-navy-450"
            }`}
          >
            <Cable className="w-4 h-4" /> Integrations Hub
          </button>
        </div>
      </div>

      {/* Right Column Details */}
      <div className="lg:col-span-3 space-y-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 md:p-8 shadow-sm">
        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-navy-950 dark:text-white border-b border-navy-50 dark:border-navy-800 pb-3">
              Clinic Identification Details
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Clinic Location Name
                </label>
                <input
                  type="text"
                  defaultValue={clinicName}
                  disabled
                  className="w-full px-3 py-2.5 bg-navy-50 dark:bg-navy-800 border border-navy-100 dark:border-navy-800 text-navy-500 rounded-xl text-sm font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Staff Representative
                </label>
                <input
                  type="text"
                  defaultValue={`${userName} (${userEmail})`}
                  disabled
                  className="w-full px-3 py-2.5 bg-navy-50 dark:bg-navy-800 border border-navy-100 dark:border-navy-800 text-navy-500 rounded-xl text-sm font-semibold cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Clearinghouse API Mode
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-navy-705 dark:text-navy-300 font-semibold">
                    <input type="radio" name="mode" defaultChecked className="text-brand-600 focus:ring-brand-500" />
                    <span>MedPayOS Sandbox (Simulated Claims Clearinghouse)</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BILLING PREFERENCES TAB */}
        {activeTab === "billing" && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-navy-950 dark:text-white border-b border-navy-50 dark:border-navy-800 pb-3">
              Billing & Claim Preferences
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-navy-100 dark:border-navy-850">
                <div>
                  <span className="font-bold text-xs text-navy-900 dark:text-white">Auto-Submit Approved Pre-scrubs</span>
                  <p className="text-[10px] text-navy-450 mt-0.5">Submit claims directly to payers if scrubber hits &gt;95% health</p>
                </div>
                <ToggleRight className="w-6 h-6 text-brand-600 cursor-pointer" />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl border border-navy-100 dark:border-navy-850">
                <div>
                  <span className="font-bold text-xs text-navy-900 dark:text-white">Patient Payment Plans Auto-Offer</span>
                  <p className="text-[10px] text-navy-450 mt-0.5">Enable patients to configure installment options for balances &gt; $100</p>
                </div>
                <ToggleRight className="w-6 h-6 text-brand-600 cursor-pointer" />
              </div>
            </div>
          </div>
        )}

        {/* SECURITY & HIPAA AUDIT LOGS TAB */}
        {activeTab === "security" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-navy-50 dark:border-navy-800 pb-3">
              <h3 className="text-base font-bold text-navy-950 dark:text-white">
                HIPAA Compliance Security Audit Logs
              </h3>
              <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 text-[10px] font-bold uppercase rounded flex items-center gap-0.5">
                <ShieldCheck className="w-3.5 h-3.5" /> HIPAA Audited
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-semibold uppercase">
                    <th className="py-2.5">User</th>
                    <th className="py-2.5">Action Performed</th>
                    <th className="py-2.5">Target Entity</th>
                    <th className="py-2.5">IP Address</th>
                    <th className="py-2.5 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50 dark:divide-navy-850 text-navy-700 dark:text-navy-300">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-3 font-semibold text-navy-900 dark:text-white">{log.user}</td>
                      <td className="py-3">{log.action}</td>
                      <td className="py-3 font-mono">{log.entity}</td>
                      <td className="py-3">{log.ipAddress}</td>
                      <td className="py-3 text-right text-navy-450">{log.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* INTEGRATIONS HUB TAB */}
        {activeTab === "integrations" && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-navy-950 dark:text-white border-b border-navy-50 dark:border-navy-800 pb-3">
              Enterprise Integrations Hub
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Epic EHR */}
              <div className="p-4 rounded-xl border border-navy-100 dark:border-navy-850 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                    EP
                  </div>
                  <div>
                    <span className="font-bold text-xs text-navy-900 dark:text-white block">Epic Systems EHR</span>
                    <p className="text-[10px] text-navy-450">Pull clinical encounters</p>
                  </div>
                </div>
                <button onClick={() => toggleIntegration("epic")}>
                  {integrations.epic ? (
                    <ToggleRight className="w-6 h-6 text-brand-600" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-navy-400" />
                  )}
                </button>
              </div>

              {/* Stripe */}
              <div className="p-4 rounded-xl border border-navy-100 dark:border-navy-850 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
                    ST
                  </div>
                  <div>
                    <span className="font-bold text-xs text-navy-900 dark:text-white block">Stripe Billing</span>
                    <p className="text-[10px] text-navy-450">Auto-process copays</p>
                  </div>
                </div>
                <button onClick={() => toggleIntegration("stripe")}>
                  {integrations.stripe ? (
                    <ToggleRight className="w-6 h-6 text-brand-600" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-navy-400" />
                  )}
                </button>
              </div>

              {/* QuickBooks */}
              <div className="p-4 rounded-xl border border-navy-100 dark:border-navy-850 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                    QB
                  </div>
                  <div>
                    <span className="font-bold text-xs text-navy-900 dark:text-white block">QuickBooks Accounting</span>
                    <p className="text-[10px] text-navy-450">Sync ledger logs</p>
                  </div>
                </div>
                <button onClick={() => toggleIntegration("quickbooks")}>
                  {integrations.quickbooks ? (
                    <ToggleRight className="w-6 h-6 text-brand-600" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-navy-400" />
                  )}
                </button>
              </div>

              {/* Twilio */}
              <div className="p-4 rounded-xl border border-navy-100 dark:border-navy-850 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 flex items-center justify-center font-bold text-xs">
                    TW
                  </div>
                  <div>
                    <span className="font-bold text-xs text-navy-900 dark:text-white block">Twilio SMS Gateway</span>
                    <p className="text-[10px] text-navy-450">Billing reminders</p>
                  </div>
                </div>
                <button onClick={() => toggleIntegration("twilio")}>
                  {integrations.twilio ? (
                    <ToggleRight className="w-6 h-6 text-brand-600" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-navy-400" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

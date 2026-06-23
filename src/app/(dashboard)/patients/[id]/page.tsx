import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import {
  Users,
  Shield,
  Heart,
  FolderHeart,
  FileText,
  CreditCard,
  Phone,
  Mail,
  User,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

export default async function PatientDetailPage({ params, searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const activeTab = resolvedSearchParams.tab || "claims";

  const patient = await prisma.patient.findUnique({
    where: { id },
    include: {
      insurancePlan: true,
      claims: {
        orderBy: { createdAt: "desc" },
      },
      invoices: {
        orderBy: { createdAt: "desc" },
      },
      payments: {
        orderBy: { paidAt: "desc" },
      },
    },
  });

  if (!patient) {
    notFound();
  }

  // Calculate stats
  const totalClaimsVal = patient.claims.reduce((acc, curr) => acc + curr.amount, 0);
  const outstandingBal = patient.invoices
    .filter((inv) => ["SENT", "OVERDUE", "VIEWED"].includes(inv.status))
    .reduce((acc, curr) => acc + curr.total, 0);
  const paymentsCleared = patient.payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Tab definitions
  const tabs = [
    { label: "Claims History", value: "claims", icon: FolderHeart, count: patient.claims.length },
    { label: "Invoices Ledger", value: "invoices", icon: FileText, count: patient.invoices.length },
    { label: "Payment History", value: "payments", icon: CreditCard, count: patient.payments.length },
  ];

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/patients"
          className="p-2 hover:bg-navy-100 dark:hover:bg-navy-800 rounded-lg text-navy-500 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-navy-900 dark:text-white flex items-center gap-2">
            Patient File: {patient.firstName} {patient.lastName}
          </h1>
          <p className="text-xs text-navy-450 mt-1">
            Registered Patient Record ID: {patient.id.slice(0, 12)}...
          </p>
        </div>
      </div>

      {/* Profile Overview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: General Profile Card */}
        <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3 border-b border-navy-50 dark:border-navy-800 pb-4">
            <div className="w-12 h-12 rounded-full bg-brand-50 dark:bg-brand-950/30 flex items-center justify-center font-bold text-brand-650 text-lg uppercase">
              {patient.firstName.charAt(0)}
              {patient.lastName.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-navy-950 dark:text-white">
                {patient.firstName} {patient.lastName}
              </h3>
              <span className="text-[10px] text-navy-400 uppercase font-semibold">
                Gender: {patient.gender}
              </span>
            </div>
          </div>

          <div className="space-y-3 text-xs text-navy-550">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-navy-400" />
              <span>{patient.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-navy-400" />
              <span>{patient.phone}</span>
            </div>
            <div className="flex items-start gap-2 border-t border-navy-50 dark:border-navy-800 pt-3">
              <Shield className="w-4 h-4 text-brand-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold text-navy-900 dark:text-white block">
                  {patient.insurancePlan?.provider || "Self-Pay"}
                </span>
                <span className="text-[10px] text-navy-400 block mt-0.5">
                  Plan: {patient.insurancePlan?.name || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Quick Stats Row */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
              Outstanding Balance
            </span>
            <div>
              <h3 className="text-2xl font-black text-brand-700 dark:text-brand-400">
                {formatCurrency(outstandingBal)}
              </h3>
              <p className="text-[10px] text-navy-400 mt-1">Pending patient payment</p>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
              Claims Log Total
            </span>
            <div>
              <h3 className="text-2xl font-black text-navy-900 dark:text-white">
                {formatCurrency(totalClaimsVal)}
              </h3>
              <p className="text-[10px] text-navy-400 mt-1">Active + settled procedures</p>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between">
            <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
              Payments Settled
            </span>
            <div>
              <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {formatCurrency(paymentsCleared)}
              </h3>
              <p className="text-[10px] text-navy-400 mt-1">Cleared transaction history</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action Tabs Menu */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-navy-100 dark:border-navy-800 pb-px mb-6 scrollbar-none">
          {tabs.map((tab) => {
            const isTabActive = tab.value === activeTab;
            const Icon = tab.icon;
            return (
              <Link
                key={tab.value}
                href={`/patients/${id}?tab=${tab.value}`}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 transition-all whitespace-nowrap
                  ${isTabActive
                    ? "border-brand-600 text-brand-600 dark:text-brand-400"
                    : "border-transparent text-navy-400 hover:text-navy-700 dark:hover:text-navy-200"}`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold
                  ${isTabActive
                    ? "bg-brand-50 dark:bg-brand-950/30 text-brand-600"
                    : "bg-navy-50 dark:bg-navy-800 text-navy-500"}`}>
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Tab content view */}
        <div>
          {/* Claims Tab */}
          {activeTab === "claims" && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-bold text-xs uppercase">
                    <th className="py-3">Claim #</th>
                    <th className="py-3 hidden sm:table-cell">ICD-10 / CPT</th>
                    <th className="py-3">Charge Fee</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right hidden sm:table-cell">Encoded Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50 dark:divide-navy-850">
                  {patient.claims.map((claim) => (
                    <tr key={claim.id} className="hover:bg-navy-50/30 transition-colors">
                      <td className="py-3.5 font-bold text-navy-950 dark:text-white">
                        <Link href={`/claims/${claim.id}`} className="hover:underline hover:text-brand-600">
                          {claim.claimNumber}
                        </Link>
                      </td>
                      <td className="py-3.5 hidden sm:table-cell">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 bg-navy-50 dark:bg-navy-800 text-[10px] font-bold text-navy-550 rounded">
                            {claim.diagnosisCode}
                          </span>
                          <span className="px-1.5 py-0.5 bg-brand-50 dark:bg-brand-950/20 text-[10px] font-bold text-brand-600 rounded">
                            {claim.procedureCode}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 font-bold text-navy-900 dark:text-white">
                        {formatCurrency(claim.amount)}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${getStatusColor(claim.status)}`}>
                          {claim.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right text-navy-400 text-xs hidden sm:table-cell">
                        {new Date(claim.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {patient.claims.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-navy-400">
                        No claims registered.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Invoices Tab */}
          {activeTab === "invoices" && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-bold text-xs uppercase">
                    <th className="py-3">Invoice Number</th>
                    <th className="py-3 hidden sm:table-cell">Insurance Paid</th>
                    <th className="py-3">Patient Responsibility</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right hidden sm:table-cell">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50 dark:divide-navy-850">
                  {patient.invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-navy-50/30 transition-colors">
                      <td className="py-3.5 font-bold text-navy-950 dark:text-white">
                        <Link href={`/invoices/${inv.id}`} className="hover:underline hover:text-brand-600">
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="py-3.5 text-navy-600 dark:text-navy-400 text-xs hidden sm:table-cell">
                        {formatCurrency(inv.insuranceCoverage)}
                      </td>
                      <td className="py-3.5 font-black text-navy-900 dark:text-white">
                        {formatCurrency(inv.patientResponsibility)}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${getStatusColor(inv.status)}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right text-navy-450 text-xs hidden sm:table-cell">
                        {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "N/A"}
                      </td>
                    </tr>
                  ))}
                  {patient.invoices.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-navy-400">
                        No invoices generated.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === "payments" && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-bold text-xs uppercase">
                    <th className="py-3 hidden md:table-cell">Transaction ID</th>
                    <th className="py-3">Amount</th>
                    <th className="py-3 hidden sm:table-cell">Method</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right hidden sm:table-cell">Settled Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50 dark:divide-navy-850">
                  {patient.payments.map((p) => (
                    <tr key={p.id} className="hover:bg-navy-50/30 transition-colors">
                      <td className="py-3.5 font-mono text-navy-950 dark:text-white text-xs font-bold hidden md:table-cell">
                        {p.transactionId}
                      </td>
                      <td className="py-3.5 font-black text-navy-900 dark:text-white">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3.5 text-xs text-navy-500 font-bold hidden sm:table-cell">
                        {p.method}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase
                          ${
                            p.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400"
                              : "bg-navy-100 text-navy-550 dark:bg-navy-800"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right text-navy-450 text-xs hidden sm:table-cell">
                        {p.paidAt ? new Date(p.paidAt).toLocaleDateString() : ""}
                      </td>
                    </tr>
                  ))}
                  {patient.payments.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-6 text-navy-400">
                        No payments settled yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

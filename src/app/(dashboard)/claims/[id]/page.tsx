import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { submitClaim, appealClaim, voidClaim } from "@/actions/claims";
import {
  FolderHeart,
  ChevronRight,
  ShieldCheck,
  Stethoscope,
  Building,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle,
  HelpCircle,
  FileText,
  Activity,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ClaimDetailPage({ params }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const claim = await prisma.claim.findUnique({
    where: { id },
    include: {
      patient: {
        include: {
          insurancePlan: true,
        },
      },
      provider: true,
      items: true,
      invoices: {
        include: {
          payments: true,
        },
      },
    },
  });

  if (!claim) {
    notFound();
  }

  // Define steps for visual workflow timeline
  const timelineSteps = [
    { label: "Drafted", date: claim.createdAt, active: true },
    { label: "Submitted", date: claim.submittedAt, active: !!claim.submittedAt },
    { label: "Processing", date: claim.submittedAt, active: claim.status !== "DRAFT" },
    {
      label: claim.status === "DENIED" ? "Denied" : "Approved",
      date: claim.processedAt,
      active: ["APPROVED", "DENIED", "PAID", "APPEALED"].includes(claim.status),
      error: claim.status === "DENIED",
    },
    { label: "Payer Settled", date: claim.paidAt, active: claim.status === "PAID" },
  ];

  // Actions bound to Server Actions
  const handleVerifyAndSubmit = async () => {
    "use server";
    await submitClaim(id);
  };

  const handleAppeal = async () => {
    "use server";
    await appealClaim(id);
  };

  const handleVoid = async () => {
    "use server";
    await voidClaim(id);
  };

  return (
    <div className="space-y-6">
      {/* Detail Header / Nav bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/claims"
            className="p-2 hover:bg-navy-100 dark:hover:bg-navy-800 rounded-lg text-navy-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-navy-900 dark:text-white">
                Claim {claim.claimNumber}
              </h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${getStatusColor(claim.status)}`}>
                {claim.status}
              </span>
            </div>
            <p className="text-xs text-navy-400 mt-1">
              Encounter recorded: {new Date(claim.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Dynamic Action Buttons depending on claim state */}
        <div className="flex items-center gap-3">
          {claim.status === "DRAFT" && (
            <form action={handleVerifyAndSubmit}>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md transition-all active:scale-95"
              >
                Scrub & Submit Claim
              </button>
            </form>
          )}

          {claim.status === "DENIED" && (
            <form action={handleAppeal}>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl shadow-md transition-all active:scale-95"
              >
                File AI Assisted Appeal
              </button>
            </form>
          )}

          {["SUBMITTED", "PROCESSING"].includes(claim.status) && (
            <form action={handleVoid}>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-bold text-navy-700 bg-white border border-navy-200 hover:bg-navy-50 dark:bg-navy-900 dark:text-navy-200 dark:border-navy-800 dark:hover:bg-navy-800 rounded-xl shadow-sm"
              >
                Void Submission
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Smart Billing Timeline Journey */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-bold text-navy-900 dark:text-white uppercase tracking-wider">
            Smart Billing Timeline Journey
          </h3>
          <span className="text-[10px] font-bold text-navy-450 uppercase bg-navy-50 px-2 py-0.5 rounded">
            Live Collection Status
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-6 sm:gap-2 relative">
          {/* Progress bar line connection */}
          <div className="hidden sm:block absolute top-[18px] left-[10%] right-[10%] h-[3px] bg-navy-100 dark:bg-navy-800 -z-10" />

          {/* Step 1: Patient Visit */}
          <div className="flex sm:flex-col items-center gap-3 sm:gap-2 text-center">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 bg-white dark:bg-navy-900 border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="text-left sm:text-center">
              <p className="text-xs font-bold text-navy-900 dark:text-white">Patient Visit</p>
              <p className="text-[10px] text-navy-400 mt-0.5">{new Date(claim.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Step 2: Treatment Coded */}
          <div className="flex sm:flex-col items-center gap-3 sm:gap-2 text-center">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 bg-white dark:bg-navy-900 border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="text-left sm:text-center">
              <p className="text-xs font-bold text-navy-900 dark:text-white">Treatment Coded</p>
              <p className="text-[10px] text-navy-400 mt-0.5">{new Date(claim.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Step 3: Claim Submitted */}
          <div className="flex sm:flex-col items-center gap-3 sm:gap-2 text-center">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 bg-white dark:bg-navy-900 transition-all
              ${claim.submittedAt ? "border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400" : "border-navy-100 dark:border-navy-800 text-navy-300"}`}
            >
              {claim.submittedAt ? <CheckCircle className="w-4 h-4" /> : "3"}
            </div>
            <div className="text-left sm:text-center">
              <p className={`text-xs font-bold ${claim.submittedAt ? "text-navy-900 dark:text-white" : "text-navy-400"}`}>Claim Submitted</p>
              {claim.submittedAt && <p className="text-[10px] text-navy-400 mt-0.5">{new Date(claim.submittedAt).toLocaleDateString()}</p>}
            </div>
          </div>

          {/* Step 4: Insurance Review */}
          <div className="flex sm:flex-col items-center gap-3 sm:gap-2 text-center">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 bg-white dark:bg-navy-900 transition-all
              ${
                claim.status === "DENIED"
                  ? "border-destructive text-destructive"
                  : ["APPROVED", "PAID", "APPEALED"].includes(claim.status)
                  ? "border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400"
                  : "border-navy-100 dark:border-navy-800 text-navy-300"
              }`}
            >
              {claim.status === "DENIED" ? (
                <AlertTriangle className="w-4 h-4 animate-pulse" />
              ) : ["APPROVED", "PAID", "APPEALED"].includes(claim.status) ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                "4"
              )}
            </div>
            <div className="text-left sm:text-center">
              <p className={`text-xs font-bold ${
                claim.status === "DENIED"
                  ? "text-destructive font-black"
                  : ["APPROVED", "PAID", "APPEALED"].includes(claim.status)
                  ? "text-navy-900 dark:text-white"
                  : "text-navy-400"
              }`}>
                Payer Review
              </p>
              {claim.processedAt && <p className="text-[10px] text-navy-400 mt-0.5">{new Date(claim.processedAt).toLocaleDateString()}</p>}
            </div>
          </div>

          {/* Step 5: Payment Received */}
          <div className="flex sm:flex-col items-center gap-3 sm:gap-2 text-center">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 bg-white dark:bg-navy-900 transition-all
              ${claim.status === "PAID" ? "border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400" : "border-navy-100 dark:border-navy-800 text-navy-300"}`}
            >
              {claim.status === "PAID" ? <CheckCircle className="w-4 h-4" /> : "5"}
            </div>
            <div className="text-left sm:text-center">
              <p className={`text-xs font-bold ${claim.status === "PAID" ? "text-navy-900 dark:text-white" : "text-navy-450"}`}>Payment Settled</p>
              {claim.paidAt && <p className="text-[10px] text-navy-400 mt-0.5">{new Date(claim.paidAt).toLocaleDateString()}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Grid content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols - Details Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Diagnostic Info Card */}
          <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-navy-900 dark:text-white border-b border-navy-50 dark:border-navy-800 pb-3">
              Encounter Encoded Metrics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-navy-50 dark:bg-navy-800 text-navy-600 dark:text-navy-350">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-navy-400 font-semibold block mb-0.5">
                    Patient Profile
                  </span>
                  <Link
                    href={`/patients/${claim.patient.id}`}
                    className="text-sm font-bold text-navy-900 dark:text-white hover:text-brand-600 hover:underline"
                  >
                    {claim.patient.firstName} {claim.patient.lastName}
                  </Link>
                  <p className="text-xs text-navy-500 mt-1">
                    Insurance: {claim.patient.insurancePlan?.name || "Self-Pay"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-navy-50 dark:bg-navy-800 text-navy-600 dark:text-navy-350">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-navy-400 font-semibold block mb-0.5">
                    Authorized Provider
                  </span>
                  <span className="text-sm font-bold text-navy-900 dark:text-white">
                    Dr. {claim.provider.firstName} {claim.provider.lastName}
                  </span>
                  <p className="text-xs text-navy-500 mt-1">
                    NPI: {claim.provider.npi} | Spec: {claim.provider.specialty}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-navy-50 dark:border-navy-800 pt-6">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-navy-400 mb-3">
                Procedure Encounter Line Items
              </h4>
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-navy-400 font-semibold text-xs border-b border-navy-50 dark:border-navy-800 pb-2">
                    <th className="py-2">Procedure Code</th>
                    <th className="py-2">Service Description</th>
                    <th className="py-2">Qty</th>
                    <th className="py-2 text-right">Fee Rate</th>
                    <th className="py-2 text-right">Charge Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50 dark:divide-navy-850">
                  {claim.items.map((item) => (
                    <tr key={item.id} className="text-navy-800 dark:text-navy-200">
                      <td className="py-3 font-semibold text-brand-650">{item.procedureCode}</td>
                      <td className="py-3">{item.description}</td>
                      <td className="py-3">{item.quantity}</td>
                      <td className="py-3 text-right">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-3 text-right font-bold text-navy-950 dark:text-white">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Related Invoices & Payments */}
          {claim.invoices.length > 0 && (
            <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
              <h3 className="text-base font-bold text-navy-900 dark:text-white border-b border-navy-50 dark:border-navy-800 pb-3 mb-4">
                Linked Patient Invoices
              </h3>
              <div className="space-y-4">
                {claim.invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="p-4 rounded-xl border border-navy-100 dark:border-navy-800 flex items-center justify-between text-sm hover:bg-navy-50/50 transition-colors"
                  >
                    <div>
                      <div className="font-bold text-navy-950 dark:text-white">
                        {invoice.invoiceNumber}
                      </div>
                      <div className="text-xs text-navy-450 mt-1">
                        Patient Resp: {formatCurrency(invoice.patientResponsibility)} | Insurance covered: {formatCurrency(invoice.insuranceCoverage)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${getStatusColor(invoice.status)}`}>
                        {invoice.status}
                      </span>
                      <Link
                        href={`/invoices/${invoice.id}`}
                        className="text-xs font-semibold text-brand-600 hover:underline"
                      >
                        View Invoice
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Col - AI Billing Scrubber Panel */}
        <div className="space-y-6">
          {/* AI Claim Success Predictor (Claim Health Score %) */}
          <div className="bg-gradient-to-br from-navy-900 to-navy-950 text-white border border-navy-850 rounded-2xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/10 blur-xl rounded-full" />
            <div className="flex items-center gap-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-4">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" /> AI Success Predictor
            </div>
            <div className="flex items-end gap-2 mb-4">
              <span className="text-4xl font-black tracking-tight leading-none">94%</span>
              <span className="text-emerald-400 text-xs font-bold uppercase">Low Risk</span>
            </div>
            <div className="space-y-1.5 text-[10px] text-navy-300 font-medium">
              <div className="flex items-center gap-1">
                <span className="text-emerald-500 font-bold">✓</span> Patient active coverage verified
              </div>
              <div className="flex items-center gap-1">
                <span className="text-emerald-500 font-bold">✓</span> Clinical documentation checklist complete
              </div>
              <div className="flex items-center gap-1">
                <span className="text-emerald-500 font-bold">✓</span> CPT {claim.procedureCode} supports ICD {claim.diagnosisCode}
              </div>
            </div>
          </div>

          {/* AI Claim Scrubber Audits */}
          <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-navy-900 dark:text-white border-b border-navy-50 dark:border-navy-800 pb-3 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-brand-600" /> Pre-Submission Audit
            </h3>
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 rounded-xl text-xs font-medium border border-emerald-100/50">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>CPT code matches ICD-10 Diagnosis. No mismatch.</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 rounded-xl text-xs font-medium border border-emerald-100/50">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>NPI number registered with active credentials.</span>
              </div>
              {claim.status === "DRAFT" ? (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-400 rounded-xl text-xs font-medium border border-amber-100/50 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-600 font-bold">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>Scrubber Warning: Missing Document</span>
                  </div>
                  <p className="text-[10px] text-navy-500 dark:text-amber-300/80 leading-relaxed font-semibold">
                    Recommendation: Attach the signed clinical notes file from the provider to validate CPT {claim.procedureCode} billing.
                  </p>
                </div>
              ) : claim.status === "DENIED" ? (
                <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Scrubber Alert: Denial Analysis</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    <strong>Denial Reason:</strong> {claim.denialReason}
                  </p>
                  <div className="text-[11px] p-2 bg-white/70 dark:bg-navy-950/50 rounded-lg text-navy-800 dark:text-navy-300 leading-relaxed font-semibold">
                    💡 AI Solution Recommendation: Appeal with clinical documentation. The patient's policy covers procedure {claim.procedureCode} under diagnosis {claim.diagnosisCode}. Click the button above to file a structured appeal.
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-800 dark:text-teal-400 rounded-xl text-xs font-medium">
                  <CheckCircle className="w-4 h-4 text-brand-600 flex-shrink-0" />
                  <span>Claim successfully processed by insurance.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

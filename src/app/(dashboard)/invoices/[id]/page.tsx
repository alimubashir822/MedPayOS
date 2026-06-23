import { getSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import { sendInvoice, cancelInvoice } from "@/actions/invoices";
import {
  FileText,
  Activity,
  User,
  Shield,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Mail,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { PrintButton } from "./print-button";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function InvoiceDetailPage({ params }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      patient: {
        include: {
          insurancePlan: true,
        },
      },
      claim: {
        include: {
          provider: true,
          items: true,
        },
      },
      payments: true,
    },
  });

  if (!invoice) {
    notFound();
  }

  // Clinic details
  const clinic = await prisma.clinic.findFirst({
    where: { organizationId: session.organizationId },
  });

  // Action methods
  const handleSendReminder = async () => {
    "use server";
    await sendInvoice(id);
  };

  const handleCancelInvoice = async () => {
    "use server";
    await cancelInvoice(id);
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/invoices"
            className="p-2 hover:bg-navy-100 dark:hover:bg-navy-800 rounded-lg text-navy-500 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-navy-900 dark:text-white">
              Invoice {invoice.invoiceNumber}
            </h1>
            <p className="text-xs text-navy-450">
              Generated: {new Date(invoice.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {invoice.status !== "PAID" && invoice.status !== "CANCELLED" && (
            <>
              <form action={handleSendReminder}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-navy-700 bg-white border border-navy-200 hover:bg-navy-50 dark:bg-navy-900 dark:text-navy-200 dark:border-navy-800 dark:hover:bg-navy-800 rounded-xl shadow-sm transition-all"
                >
                  <Mail className="w-4 h-4" /> Send Email Reminder
                </button>
              </form>
              <form action={handleCancelInvoice}>
                <button
                  type="submit"
                  className="px-4 py-2.5 text-sm font-semibold text-destructive bg-destructive/10 hover:bg-destructive/20 rounded-xl transition-all"
                >
                  Void Invoice
                </button>
              </form>
            </>
          )}
          <PrintButton />
        </div>
      </div>

      {/* Professional Billing Layout */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-8 md:p-12 shadow-sm space-y-8 max-w-4xl mx-auto print:border-none print:shadow-none print:p-0">
        {/* Brand & Address */}
        <div className="flex justify-between items-start border-b border-navy-100 dark:border-navy-800 pb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
                M
              </div>
              <span className="font-bold text-xl text-navy-900 dark:text-white">MedPayOS Billing</span>
            </div>
            <p className="text-xs text-navy-450 leading-relaxed max-w-xs">
              {clinic?.name || "MedPayOS Healthcare Clinic"}<br />
              HIPAA Professional Medical Invoicing<br />
              Phone: (555) 019-2834 | billing@medpayos.com
            </p>
          </div>
          <div className="text-right">
            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${getStatusColor(invoice.status)}`}>
              {invoice.status}
            </span>
            <div className="text-sm font-bold text-navy-900 dark:text-white mt-4">
              Patient Due Balance
            </div>
            <div className="text-3xl font-black text-brand-700 dark:text-brand-400 mt-1">
              {invoice.status === "PAID" ? "$0.00" : formatCurrency(invoice.patientResponsibility)}
            </div>
          </div>
        </div>

        {/* Bill To & Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div>
            <h4 className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
              Bill To Patient:
            </h4>
            <div className="font-bold text-navy-900 dark:text-white">
              {invoice.patient.firstName} {invoice.patient.lastName}
            </div>
            <p className="text-xs text-navy-500 leading-relaxed mt-1">
              Email: {invoice.patient.email || "N/A"}<br />
              Phone: {invoice.patient.phone || "N/A"}
            </p>
          </div>

          <div className="sm:text-right space-y-1">
            <h4 className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-2 sm:text-right">
              Invoice Information:
            </h4>
            <div className="text-xs text-navy-600 dark:text-navy-300">
              <strong>Invoice Number:</strong> {invoice.invoiceNumber}
            </div>
            <div className="text-xs text-navy-600 dark:text-navy-300">
              <strong>Linked Claim:</strong> {invoice.claim?.claimNumber || "N/A"}
            </div>
            <div className="text-xs text-navy-600 dark:text-navy-300">
              <strong>Payment Due:</strong> {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "N/A"}
            </div>
          </div>
        </div>

        {/* Claim itemization list */}
        <div>
          <h4 className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-3">
            Itemized Professional Services
          </h4>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-navy-150 dark:border-navy-800 text-navy-450 text-xs font-bold pb-2 uppercase">
                <th className="py-2">CPT Code</th>
                <th className="py-2">Procedure Description</th>
                <th className="py-2 text-right">Fee Rate</th>
                <th className="py-2 text-right">Charge Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50 dark:divide-navy-850">
              {invoice.claim?.items.map((item) => (
                <tr key={item.id} className="text-navy-800 dark:text-navy-200">
                  <td className="py-3 font-semibold text-brand-650">{item.procedureCode}</td>
                  <td className="py-3">{item.description}</td>
                  <td className="py-3 text-right">{formatCurrency(item.unitPrice)}</td>
                  <td className="py-3 text-right font-semibold">{formatCurrency(item.total)}</td>
                </tr>
              )) || (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-navy-400">
                    Direct entry service fees.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Ledger totals */}
        <div className="border-t border-navy-100 dark:border-navy-800 pt-6 flex justify-end">
          <div className="w-full max-w-xs space-y-2.5 text-sm">
            <div className="flex justify-between text-navy-550">
              <span>Gross Claim Billing:</span>
              <span className="font-semibold">{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-navy-550 border-b border-navy-50 dark:border-navy-850 pb-2">
              <span>Insurance Copay Payout:</span>
              <span className="font-semibold text-emerald-600">-{formatCurrency(invoice.insuranceCoverage)}</span>
            </div>
            <div className="flex justify-between text-navy-900 dark:text-white font-bold text-base">
              <span>Patient Total Balance:</span>
              <span>{formatCurrency(invoice.patientResponsibility)}</span>
            </div>
          </div>
        </div>

        {/* Payment Settlements history */}
        <div className="border-t border-navy-100 dark:border-navy-800 pt-6">
          <h4 className="text-xs font-bold text-navy-400 uppercase tracking-wider mb-3">
            Transaction Clearance Logs
          </h4>
          {invoice.payments.length > 0 ? (
            <div className="space-y-3">
              {invoice.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/15 border border-emerald-100/50 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-bold text-navy-900 dark:text-white">
                        Cleared via {p.method}
                      </span>
                      <span className="block text-[10px] text-navy-400 mt-0.5">
                        Trans ID: {p.transactionId}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-emerald-600 block">
                      -{formatCurrency(p.amount)}
                    </span>
                    <span className="text-[10px] text-navy-400 mt-0.5">
                      {p.paidAt ? new Date(p.paidAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-navy-400 p-3 bg-navy-50/50 dark:bg-navy-905 rounded-xl flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <span>Awaiting patient settlement. No payments recorded against this invoice yet.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

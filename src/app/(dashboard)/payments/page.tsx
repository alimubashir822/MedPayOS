import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { RecordPaymentModal } from "@/components/payments/record-payment-modal";
import {
  CreditCard,
  CheckCircle,
  HelpCircle,
  FileText,
  DollarSign,
  Calendar,
  Layers,
} from "lucide-react";

export default async function PaymentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Query payments
  const payments = await prisma.payment.findMany({
    where: {
      patient: { clinicId: { in: clinicIds } },
    },
    include: {
      patient: true,
      invoice: true,
    },
    orderBy: { paidAt: "desc" },
  });

  // Query unpaid invoices for modal switcher
  const unpaidInvoices = await prisma.invoice.findMany({
    where: {
      patient: { clinicId: { in: clinicIds } },
      status: { notIn: ["PAID", "CANCELLED"] },
    },
    include: {
      patient: true,
    },
    orderBy: { invoiceNumber: "asc" },
  });

  // Calculate Metrics
  const completedStats = await prisma.payment.aggregate({
    where: {
      status: "COMPLETED",
      patient: { clinicId: { in: clinicIds } },
    },
    _sum: { amount: true },
  });
  const totalCollected = completedStats._sum.amount || 0;

  const pendingStats = await prisma.payment.aggregate({
    where: {
      status: "PENDING",
      patient: { clinicId: { in: clinicIds } },
    },
    _sum: { amount: true },
  });
  const totalPending = pendingStats._sum.amount || 0;

  const overdueInvoicesCount = await prisma.invoice.count({
    where: {
      patient: { clinicId: { in: clinicIds } },
      status: "OVERDUE",
    },
  });

  return (
    <>
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-8 h-8 text-brand-600" /> Transaction Ledger
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            View patient billing payments, post transaction checks, and review deposit history.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <RecordPaymentModal unpaidInvoices={unpaidInvoices} />
        </div>
      </div>

      {/* Aggregated stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Total Collected Receipts
          </span>
          <h3 className="text-2xl font-black text-navy-900 dark:text-white">
            {formatCurrency(totalCollected)}
          </h3>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5" /> Fully reconciled deposits
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Pending Clearances
          </span>
          <h3 className="text-2xl font-black text-navy-900 dark:text-white">
            {formatCurrency(totalPending)}
          </h3>
          <p className="text-[10px] text-navy-400 font-semibold mt-1">
            Awaiting bank/clearinghouse clearance
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Overdue Patient Accounts
          </span>
          <h3 className="text-2xl font-black text-brand-600 dark:text-brand-400">
            {overdueInvoicesCount}
          </h3>
          <p className="text-[10px] text-amber-600 font-semibold mt-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 animate-pulse" /> Accounts need follow-up reminders
          </p>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-navy-900 dark:text-white mb-6 uppercase tracking-wider">
          Transaction Records
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 hidden md:table-cell">Transaction ID</th>
                <th className="py-4">Patient</th>
                <th className="py-4">Invoice #</th>
                <th className="py-4">Amount</th>
                <th className="py-4 hidden sm:table-cell">Method</th>
                <th className="py-4">Status</th>
                <th className="py-4 text-right hidden sm:table-cell">Settled Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50 dark:divide-navy-800/40">
              {payments.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-navy-50/30 dark:hover:bg-navy-800/10 transition-colors"
                >
                  <td className="py-4 font-mono font-bold text-navy-950 dark:text-white text-xs hidden md:table-cell">
                    {p.transactionId || `TXN-${p.id.slice(0, 8)}`}
                  </td>
                  <td className="py-4 font-semibold text-navy-900 dark:text-white">
                    {p.patient.firstName} {p.patient.lastName}
                  </td>
                  <td className="py-4">
                    {p.invoice ? (
                      <span className="text-xs font-semibold text-brand-600">
                        {p.invoice.invoiceNumber}
                      </span>
                    ) : (
                      <span className="text-xs text-navy-400">Direct Payment</span>
                    )}
                  </td>
                  <td className="py-4 font-black text-navy-900 dark:text-white">
                    {formatCurrency(p.amount)}
                  </td>
                  <td className="py-4 text-xs font-bold text-navy-500 hidden sm:table-cell">
                    {p.method}
                  </td>
                  <td className="py-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase
                        ${
                          p.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400"
                            : "bg-navy-100 text-navy-500 dark:bg-navy-800"
                        }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-4 text-right text-navy-450 text-xs hidden sm:table-cell">
                    {p.paidAt
                      ? new Date(p.paidAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "Pending"}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-navy-400">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

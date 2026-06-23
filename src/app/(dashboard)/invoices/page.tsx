import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import Link from "next/link";
import {
  FileText,
  Search,
  Filter,
  Eye,
  AlertCircle,
  CheckCircle,
  Printer,
} from "lucide-react";

interface PageProps {
  searchParams: Promise<{
    status?: string;
    query?: string;
  }>;
}

export default async function InvoicesPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const resolvedSearchParams = await searchParams;
  const activeStatus = resolvedSearchParams.status || "ALL";
  const searchQuery = resolvedSearchParams.query || "";

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  const invoiceStatuses = ["ALL", "DRAFT", "SENT", "VIEWED", "PAID", "OVERDUE", "CANCELLED"];

  // Fetch status tab counts
  const statusCounts = await Promise.all(
    invoiceStatuses.map(async (status) => {
      const count = await prisma.invoice.count({
        where: {
          patient: { clinicId: { in: clinicIds } },
          ...(status !== "ALL" ? { status } : {}),
        },
      });
      return { status, count };
    })
  );

  // Construct query filters
  const whereClause: any = {
    patient: { clinicId: { in: clinicIds } },
  };

  if (activeStatus !== "ALL") {
    whereClause.status = activeStatus;
  }

  if (searchQuery) {
    whereClause.OR = [
      { invoiceNumber: { contains: searchQuery } },
      { patient: { firstName: { contains: searchQuery } } },
      { patient: { lastName: { contains: searchQuery } } },
    ];
  }

  // Fetch invoices
  const invoices = await prisma.invoice.findMany({
    where: whereClause,
    include: {
      patient: true,
      claim: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <FileText className="w-8 h-8 text-brand-600" /> Patient Invoices
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            Manage outstanding patient balances, send invoice alerts, and print financial summaries.
          </p>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm space-y-6">
        {/* Search Input Bar */}
        <form method="GET" className="flex flex-col sm:flex-row gap-3">
          <input type="hidden" name="status" value={activeStatus} />
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-navy-400" />
            <input
              type="text"
              name="query"
              defaultValue={searchQuery}
              placeholder="Search by Invoice # or patient name..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold bg-navy-850 hover:bg-navy-900 dark:bg-navy-800 dark:hover:bg-navy-750 text-white rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
          >
            <Filter className="w-4 h-4" /> Filter Invoices
          </button>
        </form>

        {/* Status Tabs Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-navy-100 dark:border-navy-800 pb-px scrollbar-none">
          {statusCounts.map(({ status, count }) => {
            const isTabActive = status === activeStatus;
            return (
              <Link
                key={status}
                href={`/invoices?status=${status}${searchQuery ? `&query=${searchQuery}` : ""}`}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 transition-all whitespace-nowrap
                  ${isTabActive
                    ? "border-brand-600 text-brand-600 dark:text-brand-400"
                    : "border-transparent text-navy-400 hover:text-navy-700 dark:hover:text-navy-200"}`}
              >
                <span>{status}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold
                  ${isTabActive
                    ? "bg-brand-50 dark:bg-brand-950/30 text-brand-600"
                    : "bg-navy-50 dark:bg-navy-800 text-navy-500"}`}>
                  {count}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-bold text-xs uppercase tracking-wider">
                <th className="py-4">Invoice #</th>
                <th className="py-4">Patient</th>
                <th className="py-4 hidden md:table-cell">Source Claim</th>
                <th className="py-4 hidden sm:table-cell">Insurance Paid</th>
                <th className="py-4">Patient Balance</th>
                <th className="py-4">Status</th>
                <th className="py-4 hidden sm:table-cell">Due Date</th>
                <th className="py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50 dark:divide-navy-800/40">
              {invoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="hover:bg-navy-50/30 dark:hover:bg-navy-800/10 transition-colors"
                >
                  <td className="py-4 font-bold text-navy-950 dark:text-white">
                    {inv.invoiceNumber}
                  </td>
                  <td className="py-4">
                    <div className="font-semibold text-navy-900 dark:text-white">
                      {inv.patient.firstName} {inv.patient.lastName}
                    </div>
                  </td>
                  <td className="py-4 hidden md:table-cell">
                    {inv.claim ? (
                      <span className="text-xs font-semibold text-navy-500">
                        {inv.claim.claimNumber}
                      </span>
                    ) : (
                      <span className="text-xs text-navy-400">Direct Entry</span>
                    )}
                  </td>
                  <td className="py-4 text-navy-600 dark:text-navy-400 text-xs hidden sm:table-cell">
                    {formatCurrency(inv.insuranceCoverage)}
                  </td>
                  <td className="py-4 font-black text-navy-950 dark:text-white">
                    {formatCurrency(inv.patientResponsibility)}
                  </td>
                  <td className="py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${getStatusColor(inv.status)}`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-4 text-navy-500 text-xs hidden sm:table-cell">
                    {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "N/A"}
                  </td>
                  <td className="py-4 text-right">
                    <Link
                      href={`/invoices/${inv.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-650 hover:text-brand-705 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/30 dark:hover:bg-brand-900/40 px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </Link>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-navy-400 bg-navy-50/20 dark:bg-navy-950/10 rounded-xl">
                    <div className="max-w-xs mx-auto flex flex-col items-center gap-3">
                      <FileText className="w-8 h-8 text-navy-300" />
                      <p className="text-sm font-semibold">No invoices matched filters</p>
                    </div>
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

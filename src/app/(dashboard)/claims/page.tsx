import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency, getStatusColor } from "@/lib/utils";
import Link from "next/link";
import {
  FolderHeart,
  Plus,
  Search,
  Filter,
  Eye,
  FileCheck,
  AlertCircle,
  FileDown,
} from "lucide-react";

interface PageProps {
  searchParams: Promise<{
    status?: string;
    query?: string;
  }>;
}

export default async function ClaimsPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const resolvedSearchParams = await searchParams;
  const activeStatus = resolvedSearchParams.status || "ALL";
  const searchQuery = resolvedSearchParams.query || "";

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Status Tab List
  const claimStatuses = ["ALL", "DRAFT", "SUBMITTED", "PROCESSING", "APPROVED", "DENIED", "PAID", "APPEALED"];

  // Fetch count for each status
  const statusCounts = await Promise.all(
    claimStatuses.map(async (status) => {
      const count = await prisma.claim.count({
        where: {
          clinicId: { in: clinicIds },
          ...(status !== "ALL" ? { status } : {}),
        },
      });
      return { status, count };
    })
  );

  // Database Filter Options
  const whereClause: any = {
    clinicId: { in: clinicIds },
  };

  if (activeStatus !== "ALL") {
    whereClause.status = activeStatus;
  }

  if (searchQuery) {
    whereClause.OR = [
      { claimNumber: { contains: searchQuery } },
      { patient: { firstName: { contains: searchQuery } } },
      { patient: { lastName: { contains: searchQuery } } },
      { diagnosisCode: { contains: searchQuery } },
      { procedureCode: { contains: searchQuery } },
    ];
  }

  // Fetch filtered claims
  const claims = await prisma.claim.findMany({
    where: whereClause,
    include: {
      patient: {
        include: {
          insurancePlan: true,
        },
      },
      provider: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <FolderHeart className="w-8 h-8 text-brand-600" /> Claims Directory
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            Submit, scrub, and manage your organization's insurance medical claims.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-navy-700 bg-white border border-navy-200 hover:bg-navy-50 dark:bg-navy-900 dark:text-navy-200 dark:border-navy-800 dark:hover:bg-navy-800 rounded-xl shadow-sm transition-all">
            <FileDown className="w-4 h-4" /> Export Report
          </button>
          <Link
            href="/claims/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md shadow-brand-600/10 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" /> New Claim
          </Link>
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
              placeholder="Search by Claim #, patient name, ICD diagnosis or CPT procedure codes..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold bg-navy-850 hover:bg-navy-900 dark:bg-navy-800 dark:hover:bg-navy-750 text-white rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
          >
            <Filter className="w-4 h-4" /> Search Filters
          </button>
        </form>

        {/* Status Tabs Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-navy-100 dark:border-navy-800 pb-px scrollbar-none">
          {statusCounts.map(({ status, count }) => {
            const isTabActive = status === activeStatus;
            return (
              <Link
                key={status}
                href={`/claims?status=${status}${searchQuery ? `&query=${searchQuery}` : ""}`}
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
                <th className="py-4">Claim #</th>
                <th className="py-4">Patient</th>
                <th className="py-4 hidden md:table-cell">Provider</th>
                <th className="py-4 hidden md:table-cell">Insurance Payer</th>
                <th className="py-4 hidden sm:table-cell">ICD / CPT</th>
                <th className="py-4">Charge</th>
                <th className="py-4">Status</th>
                <th className="py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50 dark:divide-navy-800/40">
              {claims.map((claim) => (
                <tr
                  key={claim.id}
                  className="hover:bg-navy-50/30 dark:hover:bg-navy-800/10 transition-colors"
                >
                  <td className="py-4 font-bold text-navy-950 dark:text-white">
                    {claim.claimNumber}
                  </td>
                  <td className="py-4">
                    <div className="font-semibold text-navy-900 dark:text-white">
                      {claim.patient.firstName} {claim.patient.lastName}
                    </div>
                    <div className="text-xs text-navy-400 mt-0.5">
                      {claim.patient.phone}
                    </div>
                  </td>
                  <td className="py-4 text-navy-700 dark:text-navy-300 hidden md:table-cell">
                    <span className="text-xs">Dr. {claim.provider.lastName}</span>
                  </td>
                  <td className="py-4 hidden md:table-cell">
                    <span className="text-xs font-medium text-navy-600 dark:text-navy-400">
                      {claim.patient.insurancePlan?.provider || "Self-Pay"}
                    </span>
                  </td>
                  <td className="py-4 hidden sm:table-cell">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-navy-50 dark:bg-navy-800 text-[10px] font-bold text-navy-500">
                        {claim.diagnosisCode}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-950/20 text-[10px] font-bold text-brand-600">
                        {claim.procedureCode}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 font-bold text-navy-950 dark:text-white">
                    {formatCurrency(claim.amount)}
                  </td>
                  <td className="py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${getStatusColor(claim.status)}`}>
                      {claim.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <Link
                      href={`/claims/${claim.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-650 hover:text-brand-705 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/30 dark:hover:bg-brand-900/40 px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </Link>
                  </td>
                </tr>
              ))}
              {claims.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-navy-400 bg-navy-50/20 dark:bg-navy-950/10 rounded-xl">
                    <div className="max-w-xs mx-auto flex flex-col items-center gap-3">
                      {activeStatus === "DENIED" ? (
                        <AlertCircle className="w-8 h-8 text-destructive" />
                      ) : (
                        <FileCheck className="w-8 h-8 text-navy-300" />
                      )}
                      <p className="text-sm font-semibold">No claims matched filters</p>
                      <p className="text-xs text-navy-400">
                        Try modifying your search text or select a different status category tab.
                      </p>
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

import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import {
  FileSpreadsheet,
  Download,
  Stethoscope,
  TrendingUp,
  FileCheck,
  Percent,
} from "lucide-react";

export default async function ReportsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Fetch Providers and aggregate total billed/paid claims
  const providers = await prisma.provider.findMany({
    where: { clinicId: { in: clinicIds } },
    include: {
      claims: true,
    },
  });

  const providerReport = providers.map((prov) => {
    const totalBilled = prov.claims.reduce((acc, c) => acc + c.amount, 0);
    const paidClaims = prov.claims.filter((c) => c.status === "PAID");
    const totalRecovered = paidClaims.reduce((acc, c) => acc + c.amount, 0);

    return {
      id: prov.id,
      name: `Dr. ${prov.firstName} ${prov.lastName}`,
      specialty: prov.specialty,
      claimsCount: prov.claims.length,
      billed: totalBilled,
      recovered: totalRecovered,
    };
  });

  // Calculate high-level stats
  const totalBilledAll = providerReport.reduce((acc, p) => acc + p.billed, 0);
  const totalRecoveredAll = providerReport.reduce((acc, p) => acc + p.recovered, 0);
  const totalClaimsAll = providerReport.reduce((acc, p) => acc + p.claimsCount, 0);

  return (
    <>
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-8 h-8 text-brand-600" /> Revenue & Audit Reports
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            Download financial reports, review provider billing metrics, and audit collection performance.
          </p>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Gross Billed Charges
          </span>
          <h3 className="text-2xl font-black text-navy-900 dark:text-white">
            {formatCurrency(totalBilledAll)}
          </h3>
          <p className="text-[10px] text-navy-450 mt-1">
            Total encounters logged in system
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Reimbursement Collections
          </span>
          <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalRecoveredAll)}
          </h3>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1">
            Paid deposits + reconciled clearing logs
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Total Encounters
          </span>
          <h3 className="text-2xl font-black text-brand-650">
            {totalClaimsAll} Claims
          </h3>
          <p className="text-[10px] text-navy-400 font-semibold mt-1">
            Practitioner patient metrics
          </p>
        </div>
      </div>

      {/* Provider Performance Report */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6 border-b border-navy-50 dark:border-navy-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-navy-900 dark:text-white">Provider Performance Breakdown</h3>
            <p className="text-xs text-navy-400">Encounters, gross billing fees, and recovered payments by practitioner</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-navy-100 dark:border-navy-800 pb-2 text-navy-400 font-bold text-xs uppercase tracking-wider">
                <th className="py-4">Practitioner</th>
                <th className="py-4 hidden sm:table-cell">Department / Specialty</th>
                <th className="py-4 text-center hidden sm:table-cell">Encounters</th>
                <th className="py-4">Gross Billed</th>
                <th className="py-4">Paid Collections</th>
                <th className="py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50 dark:divide-navy-800/40">
              {providerReport.map((prov) => (
                <tr
                  key={prov.id}
                  className="hover:bg-navy-50/30 dark:hover:bg-navy-800/10 transition-colors"
                >
                  <td className="py-4 font-bold text-navy-950 dark:text-white flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-brand-650" />
                    <span>{prov.name}</span>
                  </td>
                  <td className="py-4 text-xs font-semibold text-navy-500 hidden sm:table-cell">
                    {prov.specialty}
                  </td>
                  <td className="py-4 text-center font-bold text-navy-850 dark:text-navy-300 hidden sm:table-cell">
                    {prov.claimsCount}
                  </td>
                  <td className="py-4 font-bold text-navy-900 dark:text-white">
                    {formatCurrency(prov.billed)}
                  </td>
                  <td className="py-4 font-black text-emerald-650">
                    {formatCurrency(prov.recovered)}
                  </td>
                  <td className="py-4 text-right">
                    <button className="inline-flex items-center gap-1 text-xs font-bold text-brand-650 hover:text-brand-705 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/30 dark:hover:bg-brand-900/40 px-2.5 py-1.5 rounded-lg transition-colors">
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              ))}
              {providerReport.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-navy-400">
                    No provider records found.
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

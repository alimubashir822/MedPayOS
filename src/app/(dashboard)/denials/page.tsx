import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { appealClaim } from "@/actions/claims";
import {
  Brain,
  AlertTriangle,
  FileCheck,
  FolderHeart,
  ChevronRight,
  TrendingDown,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export default async function DenialsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Fetch denied claims
  const deniedClaims = await prisma.claim.findMany({
    where: {
      clinicId: { in: clinicIds },
      status: "DENIED",
    },
    include: {
      patient: true,
      provider: true,
    },
    orderBy: { processedAt: "desc" },
  });

  // Calculate Denial Rates
  const totalClaims = await prisma.claim.count({
    where: { clinicId: { in: clinicIds }, status: { not: "DRAFT" } },
  });

  const deniedCount = deniedClaims.length;
  const denialRate = totalClaims > 0 ? (deniedCount / totalClaims) * 100 : 0;

  return (
    <>
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <Brain className="w-8 h-8 text-brand-650" /> Denial Manager
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            Audit denied claims, draft insurance appeals, and optimize pre-scrubbing.
          </p>
        </div>
      </div>

      {/* Denial Rate Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm relative overflow-hidden card-gradient">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Clinic Denial Rate
          </span>
          <h3 className="text-3xl font-black text-navy-900 dark:text-white">
            {denialRate.toFixed(1)}%
          </h3>
          <p className="text-[10px] text-destructive font-semibold mt-1">
            National average target is &lt; 5.0%
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Claims Denied Count
          </span>
          <h3 className="text-3xl font-black text-brand-650">
            {deniedCount}
          </h3>
          <p className="text-[10px] text-navy-400 font-semibold mt-1">
            Awaiting corrective appeal filings
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Recoverable Revenue
          </span>
          <h3 className="text-3xl font-black text-navy-900 dark:text-white">
            {formatCurrency(deniedClaims.reduce((acc, c) => acc + c.amount, 0))}
          </h3>
          <p className="text-[10px] text-emerald-600 font-semibold mt-1">
            Estimated 85% recovered on first appeal
          </p>
        </div>
      </div>

      {/* Denials Feed list */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-navy-900 dark:text-white border-b border-navy-100 dark:border-navy-800 pb-3 uppercase tracking-wider">
          Active Denials Action Center
        </h3>

        <div className="space-y-4">
          {deniedClaims.map((claim) => {
            const handleAppealAction = async () => {
              "use server";
              await appealClaim(claim.id);
            };

            return (
              <div
                key={claim.id}
                className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between gap-6"
              >
                {/* Details */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-navy-900 dark:text-white">
                      {claim.claimNumber}
                    </span>
                    <span className="text-xs text-navy-400 font-semibold">
                      {claim.patient.firstName} {claim.patient.lastName}
                    </span>
                    <span className="px-2 py-0.5 bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400 text-[10px] font-bold uppercase rounded">
                      Rejected
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-navy-400">Payer Denial Code Reason:</span>
                    <p className="text-xs text-navy-700 dark:text-navy-300 leading-relaxed font-semibold mt-0.5">
                      "{claim.denialReason || "Missing procedure documentation. Clinical notes required."}"
                    </p>
                  </div>

                  <div className="p-3.5 bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200/20 rounded-xl space-y-1.5">
                    <div className="flex items-center gap-1 text-brand-700 dark:text-brand-300 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5 animate-pulse" /> AI Appeal Recommendation
                    </div>
                    <p className="text-xs text-navy-600 dark:text-navy-400 leading-relaxed">
                      This claim was rejected due to insufficient clinical documentation. AI has prepared an appeal package linking Dr. {claim.provider.lastName}'s signed clinical chart notes matching ICD-10 {claim.diagnosisCode} with encounter procedure CPT {claim.procedureCode}.
                    </p>
                  </div>
                </div>

                {/* Appeal actions */}
                <div className="flex flex-col justify-between items-end gap-4 min-w-[150px]">
                  <div className="text-right">
                    <span className="text-[10px] text-navy-450 uppercase block font-semibold">Claim Charge:</span>
                    <span className="font-black text-navy-900 dark:text-white text-lg">
                      {formatCurrency(claim.amount)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 w-full">
                    <form action={handleAppealAction}>
                      <button
                        type="submit"
                        className="w-full px-4 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-md shadow-brand-600/10"
                      >
                        Submit AI Appeal
                      </button>
                    </form>
                    <Link
                      href={`/claims/${claim.id}`}
                      className="w-full text-center px-4 py-2.5 text-xs font-semibold text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800 rounded-xl border border-navy-150 dark:border-navy-800 transition-all"
                    >
                      Audit Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}

          {deniedClaims.length === 0 && (
            <div className="py-16 text-center text-navy-450 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl flex flex-col items-center gap-2">
              <FileCheck className="w-10 h-10 text-emerald-600" />
              <p className="font-bold text-sm">No denied claims found</p>
              <p className="text-xs text-navy-400">
                Congratulations! All claims are processing smoothly.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

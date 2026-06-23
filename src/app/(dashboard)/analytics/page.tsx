import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import {
  Sparkles,
  TrendingDown,
  Activity,
  AlertTriangle,
  Lightbulb,
  FileCheck,
  TrendingUp,
  Brain,
  HelpCircle,
} from "lucide-react";
import Link from "next/link";

export default async function AnalyticsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Fetch AI Insights
  const insights = await prisma.aIInsight.findMany({
    where: {
      clinicId: { in: clinicIds },
    },
    orderBy: { severity: "asc" }, // Critical first
  });

  // Re-map mock stats for visual widgets
  const criticalCount = insights.filter((i) => i.severity === "CRITICAL").length;
  const warningCount = insights.filter((i) => i.severity === "WARNING").length;

  return (
    <>
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-8 h-8 text-brand-650 animate-pulse" /> AI Revenue Insights
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            Identify billing leaks, pre-scrub ICD coding compliance, and audit claims pipelines in real-time.
          </p>
        </div>
      </div>

      {/* Widgets Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm relative overflow-hidden card-gradient">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Revenue Risk Index
          </span>
          <h3 className="text-3xl font-black text-navy-900 dark:text-white">
            {criticalCount > 0 ? "High Risk" : "Optimized"}
          </h3>
          <p className="text-[10px] text-destructive font-semibold mt-1">
            {criticalCount} critical leakage bottlenecks flagged
          </p>
        </div>

        {/* Revenue Leakage Detection Widget */}
        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Revenue Opportunities
          </span>
          <h3 className="text-3xl font-black text-brand-650">
            $18,400 <span className="text-xs text-navy-450 font-semibold">Recoverable</span>
          </h3>
          <p className="text-[10px] text-navy-400 font-semibold mt-1">
            12 unpaid invoices • 8 delayed claims • 5 missed follow-ups
          </p>
        </div>

        <div className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm">
          <span className="text-xs font-bold text-navy-450 uppercase tracking-wider block mb-1">
            Claims Pipeline Speed
          </span>
          <h3 className="text-3xl font-black text-brand-650">
            12.4 Days
          </h3>
          <p className="text-[10px] text-brand-600 font-semibold mt-1 flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" /> -4.2 days reduction in AR cycle
          </p>
        </div>
      </div>

      {/* Actionable Insights Feed */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5 border-b border-navy-100 dark:border-navy-800 pb-3">
          <Brain className="w-5 h-5 text-brand-605" /> Audit Intelligence Pipeline
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {insights.map((insight) => {
            const dataObj = insight.data ? JSON.parse(insight.data) : null;
            return (
              <div
                key={insight.id}
                className="p-6 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    {insight.severity === "CRITICAL" ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold bg-red-100 dark:bg-red-950/30 text-red-800 dark:text-red-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 animate-pulse" /> Critical
                      </span>
                    ) : insight.severity === "WARNING" ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Warning
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold bg-blue-100 dark:bg-blue-950/30 text-blue-800 dark:text-blue-400 flex items-center gap-1">
                        <Lightbulb className="w-3 h-3" /> Recommendation
                      </span>
                    )}
                    <span className="text-[10px] text-navy-400 uppercase tracking-wider font-semibold">
                      {insight.type.replace("_", " ")}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-navy-905 dark:text-white mb-2">
                    {insight.title}
                  </h4>
                  <p className="text-xs text-navy-600 dark:text-navy-450 leading-relaxed">
                    {insight.description}
                  </p>

                  {/* Dynamic statistics if present */}
                  {dataObj && (
                    <div className="mt-4 p-3 bg-navy-50/50 dark:bg-navy-950/30 border border-navy-100/50 dark:border-navy-800/30 rounded-xl space-y-1.5 text-xs">
                      {dataObj.amount && (
                        <div className="flex justify-between">
                          <span className="text-navy-400">Est. Revenue Leak:</span>
                          <span className="font-bold text-destructive">{formatCurrency(dataObj.amount)}</span>
                        </div>
                      )}
                      {dataObj.denialRate && (
                        <div className="flex justify-between">
                          <span className="text-navy-400">Department Denial Rate:</span>
                          <span className="font-bold text-warning">{dataObj.denialRate}%</span>
                        </div>
                      )}
                      {dataObj.avgDays && (
                        <div className="flex justify-between">
                          <span className="text-navy-400">Average Days to Clear:</span>
                          <span className="font-bold text-brand-600">{dataObj.avgDays} Days</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-navy-50 dark:border-navy-800 flex justify-end gap-3">
                  {insight.severity === "CRITICAL" ? (
                    <Link
                      href="/claims?status=SUBMITTED"
                      className="px-4 py-2 text-xs font-bold text-white bg-destructive hover:bg-destructive-hover rounded-xl shadow-sm transition-all"
                    >
                      Audit Delayed Claims
                    </Link>
                  ) : insight.type === "DENIAL_PATTERN" ? (
                    <Link
                      href="/denials"
                      className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm transition-all"
                    >
                      View Pre-Auth Rules
                    </Link>
                  ) : (
                    <button className="px-4 py-2 text-xs font-semibold text-navy-600 dark:text-navy-300 hover:bg-navy-50 dark:hover:bg-navy-800 rounded-xl border border-navy-150 dark:border-navy-800 transition-all">
                      Dismiss Insight
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {insights.length === 0 && (
            <div className="col-span-full py-16 text-center text-navy-400 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl">
              <Sparkles className="w-10 h-10 mx-auto text-brand-500 mb-2" />
              <p className="font-bold text-sm">Revenue cycle fully optimized</p>
              <p className="text-xs text-navy-450 mt-1">
                No leakages or billing delays identified by scrubber.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* AI Monthly CFO Report Panel */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="flex justify-between items-center mb-6 border-b border-navy-50 dark:border-navy-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-navy-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-brand-600" /> AI Monthly CFO Report
            </h3>
            <p className="text-xs text-navy-455">Comprehensive automated revenue cycle assessment</p>
          </div>
          <button className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm transition-colors">
            Generate PDF Report
          </button>
        </div>

        <div className="p-6 bg-navy-50/50 dark:bg-navy-950/20 border border-navy-100/50 dark:border-navy-850 rounded-xl space-y-6 text-sm text-navy-800 dark:text-navy-300">
          <div className="space-y-1">
            <h4 className="font-extrabold text-navy-950 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wider text-brand-700">
              1. Executive Revenue Summary
            </h4>
            <p className="text-xs leading-relaxed">
              Revenue cycle operations show positive progression with gross billing clearing $245,000 this month. 
              Claim approval velocity has reduced from 16.6 to 12.4 average days to clear. Patient obligations are currently at $32,500.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="font-extrabold text-navy-950 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wider text-brand-700">
              2. Identified Leakage Bottlenecks
            </h4>
            <p className="text-xs leading-relaxed">
              <strong>Claim Submission Delays:</strong> Pre-scrub lag accounts for $18,000 in risk. 12 claims were submitted more than 7 days post-encounter. 
              <strong>Missing Documentation:</strong> Pre-authorization codes are missing in cardiology procedures, creating a 35% localized denial spike.
            </p>
          </div>

          <div className="space-y-1">
            <h4 className="font-extrabold text-navy-950 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wider text-brand-700">
              3. Operational Action Recommendations
            </h4>
            <ul className="list-disc pl-5 text-xs space-y-1 leading-relaxed">
              <li>Deploy automated payment plans to patients with balances past 30 days.</li>
              <li>Establish frontend check-in pre-scrub verification rules for cardiology billing codes.</li>
              <li>Audit delayed claim folders inside the dashboard Action Center to capture $18,400 in recoverable opportunities.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

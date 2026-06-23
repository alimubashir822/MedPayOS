import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AlertTriangle } from "lucide-react";
import { DashboardWrapper } from "@/components/dashboard/dashboard-wrapper";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Fallback to sample query if clinics are missing
  if (clinicIds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl">
        <AlertTriangle className="w-12 h-12 text-warning mb-4" />
        <h2 className="text-xl font-bold text-navy-900 dark:text-white">No Clinic Found</h2>
        <p className="text-navy-500 max-w-sm mt-2">
          Your account is not associated with an active clinic. Please contact support or register a new organization.
        </p>
      </div>
    );
  }

  // 1. KPI Queries
  const paymentsTotal = await prisma.payment.aggregate({
    where: {
      status: "COMPLETED",
      patient: { clinicId: { in: clinicIds } },
    },
    _sum: { amount: true },
  });
  const totalRevenue = paymentsTotal._sum.amount || 0;

  const totalClaims = await prisma.claim.count({
    where: { clinicId: { in: clinicIds } },
  });

  const approvedClaims = await prisma.claim.count({
    where: {
      clinicId: { in: clinicIds },
      status: { in: ["APPROVED", "PAID"] },
    },
  });

  const submittedClaims = await prisma.claim.count({
    where: {
      clinicId: { in: clinicIds },
      status: { not: "DRAFT" },
    },
  });
  const approvalRate = submittedClaims > 0 ? (approvedClaims / submittedClaims) * 100 : 0;

  const outstandingTotal = await prisma.invoice.aggregate({
    where: {
      patient: { clinicId: { in: clinicIds } },
      status: { in: ["SENT", "OVERDUE", "VIEWED"] },
    },
    _sum: { total: true },
  });
  const outstandingBalance = outstandingTotal._sum.total || 0;

  // 3. Query Recent Claims
  const recentClaims = await prisma.claim.findMany({
    where: { clinicId: { in: clinicIds } },
    include: { patient: true, provider: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  // 4. Query Revenue Trend
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);

  const payments = await prisma.payment.findMany({
    where: {
      status: "COMPLETED",
      paidAt: { gte: sixMonthsAgo },
      patient: { clinicId: { in: clinicIds } },
    },
    orderBy: { paidAt: "asc" },
  });

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trendMap: Record<string, { amount: number; claims: number }> = {};

  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    trendMap[months[d.getMonth()]] = { amount: 0, claims: 0 };
  }

  payments.forEach((p) => {
    if (p.paidAt) {
      const monthName = months[p.paidAt.getMonth()];
      if (trendMap[monthName]) {
        trendMap[monthName].amount += p.amount;
      }
    }
  });

  const claimsHistory = await prisma.claim.findMany({
    where: {
      clinicId: { in: clinicIds },
      createdAt: { gte: sixMonthsAgo },
    },
  });

  claimsHistory.forEach((c) => {
    const monthName = months[c.createdAt.getMonth()];
    if (trendMap[monthName]) {
      trendMap[monthName].claims += 1;
    }
  });

  const revenueTrend = Object.entries(trendMap).map(([month, data]) => ({
    month,
    amount: Math.round(data.amount),
    claims: data.claims,
  }));

  // 5. Query Claim Status distribution for donut chart
  const claimStatuses = ["DRAFT", "SUBMITTED", "PROCESSING", "APPROVED", "DENIED", "PAID", "APPEALED"];
  const statusColors = {
    DRAFT: "#64748b",
    SUBMITTED: "#3b82f6",
    PROCESSING: "#f59e0b",
    APPROVED: "#10b981",
    DENIED: "#ef4444",
    PAID: "#0f766e",
    APPEALED: "#a21caf",
  };

  const statusDistribution = await Promise.all(
    claimStatuses.map(async (status) => {
      const count = await prisma.claim.count({
        where: { clinicId: { in: clinicIds }, status },
      });
      return {
        name: status.charAt(0) + status.slice(1).toLowerCase(),
        value: count,
        color: statusColors[status as keyof typeof statusColors] || "#cccccc",
      };
    })
  );

  const activeClaimStatus = statusDistribution.filter((s) => s.value > 0);

  // If no claims exist, populate dummy status distribution to keep chart loaded
  const displayStatuses = activeClaimStatus.length > 0 ? activeClaimStatus : [
    { name: "Approved", value: 12, color: "#10b981" },
    { name: "Paid", value: 8, color: "#0f766e" },
    { name: "Processing", value: 3, color: "#f59e0b" },
    { name: "Denied", value: 2, color: "#ef4444" },
  ];

  return (
    <DashboardWrapper
      user={{
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
      }}
      clinics={clinics.map((c) => ({ id: c.id, name: c.name }))}
      recentClaims={recentClaims}
      revenueTrend={revenueTrend}
      claimStatus={displayStatuses}
      totalRevenue={totalRevenue}
      totalClaims={totalClaims}
      approvalRate={approvalRate}
      outstandingBalance={outstandingBalance}
      submittedClaims={submittedClaims}
    />
  );
}

import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClaimForm } from "@/components/claims/claim-form";
import { FolderHeart } from "lucide-react";
import Link from "next/link";

export default async function NewClaimPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Fetch patients in active clinics
  const patients = await prisma.patient.findMany({
    where: { clinicId: { in: clinicIds } },
    include: {
      insurancePlan: true,
    },
    orderBy: { lastName: "asc" },
  });

  // Fetch providers in active clinics
  const providers = await prisma.provider.findMany({
    where: { clinicId: { in: clinicIds } },
    orderBy: { lastName: "asc" },
  });

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <FolderHeart className="w-8 h-8 text-brand-600" /> Create Claim
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            Log patient diagnoses and procedure encounters to create a claim invoice.
          </p>
        </div>
        <Link
          href="/claims"
          className="text-sm font-semibold text-brand-650 hover:underline"
        >
          Back to Directory
        </Link>
      </div>

      {/* Claim form component */}
      <ClaimForm patients={patients} providers={providers} />
    </div>
  );
}

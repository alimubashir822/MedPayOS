import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Settings } from "lucide-react";
import { SettingsWrapper } from "@/components/settings/settings-wrapper";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const clinic = await prisma.clinic.findFirst({
    where: { organizationId: session.organizationId },
  });

  return (
    <>
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <Settings className="w-8 h-8 text-brand-600" /> Platform Settings
          </h1>
          <p className="text-navy-500 dark:text-navy-450 text-sm mt-0.5">
            Configure clinic properties, manage clearinghouse credentials, set user privileges, and audit HIPAA logs.
          </p>
        </div>
      </div>

      <SettingsWrapper
        clinicName={clinic?.name || "MedPayOS Main Clinic"}
        userName={session.name}
        userEmail={session.email}
        userRole={session.role}
      />
    </>
  );
}

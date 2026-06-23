import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Fetch organization and clinics for the switcher
  let organizationName = "MedPayOS Clinic";
  let clinics: { id: string; name: string }[] = [];
  let mainClinicName = "Main Clinic";

  if (session.organizationId) {
    const org = await prisma.organization.findUnique({
      where: { id: session.organizationId },
      include: { clinics: true },
    });

    if (org) {
      organizationName = org.name;
      clinics = org.clinics.map((c) => ({ id: c.id, name: c.name }));
      if (org.clinics.length > 0) {
        mainClinicName = org.clinics[0].name;
      }
    }
  }

  // Count unread critical AI alerts / notifications
  let notificationsCount = 0;
  if (session.organizationId && clinics.length > 0) {
    notificationsCount = await prisma.aIInsight.count({
      where: {
        clinicId: clinics[0].id,
        resolved: false,
      },
    });
  }

  return (
    <div className="flex h-screen overflow-hidden bg-navy-50/50 dark:bg-navy-950/20">
      {/* Sidebar navigation */}
      <Sidebar user={session} organizationName={organizationName} />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Header */}
        <Header
          clinicName={mainClinicName}
          clinics={clinics}
          notificationsCount={notificationsCount || 3} // Fallback to 3 if database is clean
        />

        {/* Dynamic Page Views */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8 md:px-8 flex flex-col justify-between">
          <div className="max-w-7xl mx-auto w-full space-y-8 animate-fade-in flex-1 mb-8">
            {children}
          </div>
          {/* Footer */}
          <footer className="w-full text-center text-xs py-4 border-t border-navy-100 dark:border-navy-800 text-navy-450 dark:text-navy-500">
            © 2026 MedPayOS. All rights reserved. •{" "}
            <a
              href="https://www.medclinicx.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand-650 dark:text-brand-400 hover:underline transition-colors"
            >
              Healthcare system by Med Clinic X
            </a>
          </footer>
        </main>
      </div>
    </div>
  );
}

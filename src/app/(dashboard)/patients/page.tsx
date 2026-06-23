import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { CreatePatientModal } from "@/components/patients/create-patient-modal";
import Link from "next/link";
import {
  Users,
  Search,
  Filter,
  Eye,
  Activity,
  Heart,
  Shield,
  CreditCard,
} from "lucide-react";

interface PageProps {
  searchParams: Promise<{
    query?: string;
  }>;
}

export default async function PatientsPage({ searchParams }: PageProps) {
  const session = await getSession();
  if (!session) redirect("/login");

  const resolvedSearchParams = await searchParams;
  const searchQuery = resolvedSearchParams.query || "";

  const clinics = await prisma.clinic.findMany({
    where: { organizationId: session.organizationId },
  });
  const clinicIds = clinics.map((c) => c.id);

  // Retrieve patient records with active unpaid invoices for balance calculation
  const patients = await prisma.patient.findMany({
    where: {
      clinicId: { in: clinicIds },
      ...(searchQuery
        ? {
            OR: [
              { firstName: { contains: searchQuery } },
              { lastName: { contains: searchQuery } },
              { email: { contains: searchQuery } },
              { phone: { contains: searchQuery } },
            ],
          }
        : {}),
    },
    include: {
      insurancePlan: true,
      invoices: {
        where: {
          status: { in: ["SENT", "OVERDUE", "VIEWED"] },
        },
      },
    },
    orderBy: { lastName: "asc" },
  });

  // Fetch insurance options for registration dialog
  const insurancePlans = await prisma.insurancePlan.findMany({
    orderBy: { provider: "asc" },
  });

  return (
    <>
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-brand-600" /> Patient Directory
          </h1>
          <p className="text-navy-500 dark:text-navy-400 text-sm mt-0.5">
            Access patient profiles, verify insurance policies, and review ledger balances.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <CreatePatientModal insurancePlans={insurancePlans} />
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 shadow-sm">
        <form method="GET" className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-navy-400" />
            <input
              type="text"
              name="query"
              defaultValue={searchQuery}
              placeholder="Search by patient name, email, or telephone number..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold bg-navy-850 hover:bg-navy-900 dark:bg-navy-800 dark:hover:bg-navy-750 text-white rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
          >
            Search Directory
          </button>
        </form>
      </div>

      {/* Patients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {patients.map((patient) => {
          const outstandingBalance = patient.invoices.reduce((acc, curr) => acc + curr.total, 0);

          return (
            <div
              key={patient.id}
              className="p-6 rounded-2xl bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 shadow-sm relative overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between"
            >
              {/* Top details */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-950/30 flex items-center justify-center font-bold text-brand-650 uppercase">
                      {patient.firstName.charAt(0)}
                      {patient.lastName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-navy-950 dark:text-white leading-none">
                        {patient.firstName} {patient.lastName}
                      </h4>
                      <span className="text-[10px] text-navy-400 mt-1 block uppercase font-semibold">
                        Gender: {patient.gender}
                      </span>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase
                    ${
                      outstandingBalance > 0
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400"
                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400"
                    }`}
                  >
                    {outstandingBalance > 0 ? "Outstanding Balance" : "Account Clear"}
                  </span>
                </div>

                <div className="space-y-2 border-t border-navy-50 dark:border-navy-800 pt-3 text-xs text-navy-500">
                  <div className="flex justify-between">
                    <span>Contact Email:</span>
                    <span className="font-semibold text-navy-850 dark:text-navy-200">{patient.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Telephone:</span>
                    <span className="font-semibold text-navy-850 dark:text-navy-200">{patient.phone}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Insurance Payer:</span>
                    <span className="font-bold text-brand-650">{patient.insurancePlan?.provider || "Self-Pay"}</span>
                  </div>
                </div>
              </div>

              {/* Bottom values and trigger */}
              <div className="mt-6 pt-4 border-t border-navy-50 dark:border-navy-800 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-navy-450 block uppercase font-semibold">Outstanding Due:</span>
                  <span className="font-black text-navy-900 dark:text-white text-base">
                    {formatCurrency(outstandingBalance)}
                  </span>
                </div>
                <Link
                  href={`/patients/${patient.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-650 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/30 dark:hover:bg-brand-900/40 px-3 py-2 rounded-xl transition-all"
                >
                  <Eye className="w-3.5 h-3.5" /> Full File
                </Link>
              </div>
            </div>
          );
        })}
        {patients.length === 0 && (
          <div className="col-span-full py-16 text-center text-navy-450 bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl">
            <Users className="w-10 h-10 mx-auto text-navy-300 mb-2" />
            <p className="font-bold text-sm">No patient files found</p>
            <p className="text-xs text-navy-400 mt-1">
              Add a new patient record or modify your query inputs.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

"use client";

import { useActionState, useState } from "react";
import { createPatient, type PatientActionState } from "@/actions/patients";
import { Plus, X, UserPlus, FileText, User } from "lucide-react";

interface InsurancePlan {
  id: string;
  name: string;
  provider: string;
}

interface CreatePatientModalProps {
  insurancePlans: InsurancePlan[];
}

export function CreatePatientModal({ insurancePlans }: CreatePatientModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState<PatientActionState, FormData>(
    createPatient,
    undefined
  );

  return (
    <>
      {/* Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md transition-all active:scale-95"
      >
        <Plus className="w-4 h-4" /> Add Patient
      </button>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 md:p-8 w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto animate-scale-in">
            {/* Close */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-navy-50 text-navy-450 hover:text-navy-700 dark:hover:bg-navy-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <div className="mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-50 dark:bg-brand-950/40 rounded-xl flex items-center justify-center text-brand-650">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-navy-950 dark:text-white">Register Patient</h3>
                <p className="text-xs text-navy-400">Add profile details & insurance policy</p>
              </div>
            </div>

            {/* Form */}
            <form action={formAction} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* First Name */}
                <div>
                  <label htmlFor="firstName" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    placeholder="John"
                    className="w-full px-3 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                  />
                  {state?.errors?.firstName && (
                    <p className="text-xs text-destructive mt-1 font-medium">{state.errors.firstName[0]}</p>
                  )}
                </div>

                {/* Last Name */}
                <div>
                  <label htmlFor="lastName" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    placeholder="Smith"
                    className="w-full px-3 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                  />
                  {state?.errors?.lastName && (
                    <p className="text-xs text-destructive mt-1 font-medium">{state.errors.lastName[0]}</p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="john.smith@example.com"
                  className="w-full px-3 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                />
                {state?.errors?.email && (
                  <p className="text-xs text-destructive mt-1 font-medium">{state.errors.email[0]}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="phone" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Phone Number
                </label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  placeholder="(555) 000-0000"
                  className="w-full px-3 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                />
                {state?.errors?.phone && (
                  <p className="text-xs text-destructive mt-1 font-medium">{state.errors.phone[0]}</p>
                )}
              </div>

              {/* Gender selection */}
              <div>
                <label htmlFor="gender" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Patient Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  className="w-full px-3 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {state?.errors?.gender && (
                  <p className="text-xs text-destructive mt-1 font-medium">{state.errors.gender[0]}</p>
                )}
              </div>

              {/* Insurance Plan Selector */}
              <div>
                <label htmlFor="insurancePlanId" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Insurance Provider Coverage
                </label>
                <select
                  id="insurancePlanId"
                  name="insurancePlanId"
                  className="w-full px-3 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                >
                  <option value="">-- Select Insurance Coverage Plan --</option>
                  {insurancePlans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.provider} - {plan.name}
                    </option>
                  ))}
                </select>
                {state?.errors?.insurancePlanId && (
                  <p className="text-xs text-destructive mt-1 font-medium">{state.errors.insurancePlanId[0]}</p>
                )}
              </div>

              {state?.message && (
                <div className="p-3 bg-destructive/10 text-destructive text-xs font-semibold rounded-xl">
                  {state.message}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-navy-50 dark:border-navy-800 mt-6">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-navy-600 hover:bg-navy-50 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1 px-5 py-2 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all shadow-md"
                >
                  {isPending ? "Registering..." : "Create Patient Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

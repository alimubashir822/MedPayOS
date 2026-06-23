"use client";

import { useActionState, useState } from "react";
import { createClaim, type ClaimActionState } from "@/actions/claims";
import {
  User,
  Activity,
  DollarSign,
  ArrowRight,
  ArrowLeft,
  Check,
  Stethoscope,
  Shield,
  HelpCircle,
} from "lucide-react";
import Link from "next/link";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  insurancePlan?: {
    id: string;
    name: string;
    provider: string;
    coveragePercent: number;
  } | null;
}

interface Provider {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string | null;
}

interface ClaimFormProps {
  patients: Patient[];
  providers: Provider[];
}

export function ClaimForm({ patients, providers }: ClaimFormProps) {
  const [state, formAction, isPending] = useActionState<ClaimActionState, FormData>(
    createClaim,
    undefined
  );

  const [step, setStep] = useState(1);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [selectedProviderId, setSelectedProviderId] = useState("");

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  // Common ICD-10 codes for healthcare demo
  const commonIcdCodes = [
    { code: "I10", desc: "Essential (primary) hypertension" },
    { code: "E11.9", desc: "Type 2 diabetes mellitus without complications" },
    { code: "J06.9", desc: "Acute nasopharyngitis (common cold)" },
    { code: "M54.5", desc: "Low back pain" },
    { code: "K21.0", desc: "Gastro-esophageal reflux disease with esophagitis" },
  ];

  // Common CPT codes for billing demo
  const commonCptCodes = [
    { code: "99213", desc: "Outpatient doctor visit, 15 minutes" },
    { code: "99214", desc: "Outpatient doctor visit, 25 minutes" },
    { code: "99215", desc: "Outpatient doctor visit, 40 minutes" },
    { code: "99203", desc: "New patient visit, 30 minutes" },
    { code: "36415", desc: "Collection of venous blood (blood draw)" },
  ];

  const handleNext = () => {
    if (step === 1 && !selectedPatientId) return;
    if (step === 2 && !selectedProviderId) return;
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
  };

  return (
    <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 md:p-8 shadow-sm max-w-2xl mx-auto">
      {/* Form Step Indicators */}
      <div className="flex items-center justify-between mb-8 border-b border-navy-100 dark:border-navy-800 pb-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                ${
                  step === s
                    ? "bg-brand-600 text-white"
                    : step > s
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400"
                    : "bg-navy-50 dark:bg-navy-800 text-navy-400"
                }`}
            >
              {step > s ? <Check className="w-3.5 h-3.5" /> : s}
            </span>
            <span
              className={`text-xs font-semibold ${
                step === s ? "text-navy-900 dark:text-white" : "text-navy-400"
              }`}
            >
              {s === 1 ? "Patient Selection" : s === 2 ? "Provider & Diagnostics" : "Finances & Notes"}
            </span>
            {s < 3 && <div className="w-8 h-px bg-navy-200 dark:bg-navy-800 mx-2" />}
          </div>
        ))}
      </div>

      <form action={formAction} className="space-y-6">
        {/* Step 1: Patient Selection */}
        {step === 1 && (
          <div className="space-y-6 animate-scale-in">
            <div>
              <label htmlFor="patientId" className="block text-sm font-semibold text-navy-800 dark:text-navy-200 mb-2">
                Select Patient Record
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-navy-400" />
                <select
                  id="patientId"
                  name="patientId"
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                >
                  <option value="">-- Choose a Patient --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.firstName} {p.lastName}
                    </option>
                  ))}
                </select>
              </div>
              {state?.errors?.patientId && (
                <p className="text-xs text-destructive mt-1.5 font-medium">{state.errors.patientId[0]}</p>
              )}
            </div>

            {selectedPatient && (
              <div className="p-4 rounded-xl bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200/30 space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-350">
                  Active Insurance Coverage
                </h4>
                <div className="flex justify-between text-sm">
                  <span className="text-navy-500">Plan Payer:</span>
                  <span className="font-semibold text-navy-800 dark:text-white">
                    {selectedPatient.insurancePlan?.provider || "Self-Pay"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-navy-500">Policy Name:</span>
                  <span className="font-medium text-navy-700 dark:text-navy-200">
                    {selectedPatient.insurancePlan?.name || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-navy-500">Insurance Co-Pay Cover:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    {selectedPatient.insurancePlan ? `${selectedPatient.insurancePlan.coveragePercent}%` : "0%"}
                  </span>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-navy-50 dark:border-navy-800">
              <button
                type="button"
                onClick={handleNext}
                disabled={!selectedPatientId}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all shadow-md"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Provider & Diagnostics */}
        {step === 2 && (
          <div className="space-y-6 animate-scale-in">
            {/* Input hidden patient ID */}
            <input type="hidden" name="patientId" value={selectedPatientId} />

            <div>
              <label htmlFor="providerId" className="block text-sm font-semibold text-navy-800 dark:text-navy-200 mb-2">
                Attending Healthcare Provider
              </label>
              <div className="relative">
                <Stethoscope className="absolute left-3 top-3 w-5 h-5 text-navy-400" />
                <select
                  id="providerId"
                  name="providerId"
                  value={selectedProviderId}
                  onChange={(e) => setSelectedProviderId(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                >
                  <option value="">-- Choose a Practitioner --</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      Dr. {p.firstName} {p.lastName} ({p.specialty})
                    </option>
                  ))}
                </select>
              </div>
              {state?.errors?.providerId && (
                <p className="text-xs text-destructive mt-1.5 font-medium">{state.errors.providerId[0]}</p>
              )}
            </div>

            {/* ICD-10 Code */}
            <div>
              <label htmlFor="diagnosisCode" className="block text-sm font-semibold text-navy-800 dark:text-navy-200 mb-2">
                ICD-10 Diagnosis Code
              </label>
              <input
                type="text"
                id="diagnosisCode"
                name="diagnosisCode"
                placeholder="e.g. I10"
                className="w-full px-4 py-2.5 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm font-semibold uppercase"
              />
              {state?.errors?.diagnosisCode && (
                <p className="text-xs text-destructive mt-1.5 font-medium">{state.errors.diagnosisCode[0]}</p>
              )}

              {/* Code Hints */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {commonIcdCodes.map((icd) => (
                  <button
                    key={icd.code}
                    type="button"
                    onClick={() => {
                      const input = document.getElementById("diagnosisCode") as HTMLInputElement;
                      if (input) input.value = icd.code;
                    }}
                    className="px-2.5 py-1 text-[10px] font-bold bg-navy-50 hover:bg-navy-100 dark:bg-navy-800 dark:hover:bg-navy-750 text-navy-500 rounded border border-navy-100/50 dark:border-navy-800/50 transition-colors"
                    title={icd.desc}
                  >
                    {icd.code} - {icd.desc.slice(0, 15)}...
                  </button>
                ))}
              </div>
            </div>

            {/* CPT Code */}
            <div>
              <label htmlFor="procedureCode" className="block text-sm font-semibold text-navy-800 dark:text-navy-200 mb-2">
                CPT Procedure Code
              </label>
              <input
                type="text"
                id="procedureCode"
                name="procedureCode"
                placeholder="e.g. 99213"
                className="w-full px-4 py-2.5 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm font-semibold"
              />
              {state?.errors?.procedureCode && (
                <p className="text-xs text-destructive mt-1.5 font-medium">{state.errors.procedureCode[0]}</p>
              )}

              {/* Code Hints */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {commonCptCodes.map((cpt) => (
                  <button
                    key={cpt.code}
                    type="button"
                    onClick={() => {
                      const input = document.getElementById("procedureCode") as HTMLInputElement;
                      if (input) input.value = cpt.code;
                    }}
                    className="px-2.5 py-1 text-[10px] font-bold bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/20 dark:hover:bg-brand-900/40 text-brand-650 rounded border border-brand-100/10 transition-colors"
                    title={cpt.desc}
                  >
                    {cpt.code} - {cpt.desc.slice(0, 15)}...
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-navy-50 dark:border-navy-800">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800 rounded-xl transition-all"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={!selectedProviderId}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all shadow-md"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Finance & Notes */}
        {step === 3 && (
          <div className="space-y-6 animate-scale-in">
            {/* Hidden selected values */}
            <input type="hidden" name="patientId" value={selectedPatientId} />
            <input type="hidden" name="providerId" value={selectedProviderId} />

            {/* Charge Amount */}
            <div>
              <label htmlFor="amount" className="block text-sm font-semibold text-navy-800 dark:text-navy-200 mb-2">
                Procedure Charge Fee
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 w-5 h-5 text-navy-400" />
                <input
                  type="number"
                  step="0.01"
                  id="amount"
                  name="amount"
                  placeholder="e.g. 150.00"
                  className="w-full pl-10 pr-4 py-2.5 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm font-bold"
                />
              </div>
              {state?.errors?.amount && (
                <p className="text-xs text-destructive mt-1.5 font-medium">{state.errors.amount[0]}</p>
              )}
            </div>

            {/* Additional Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-semibold text-navy-800 dark:text-navy-200 mb-2">
                Scrubber Audit Notes (Optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                placeholder="Enter any clinical observation or pre-authorization comments..."
                className="w-full px-4 py-2.5 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
              />
            </div>

            {state?.message && (
              <div className="p-3 bg-destructive/10 text-destructive text-xs font-semibold rounded-xl">
                {state.message}
              </div>
            )}

            <div className="flex justify-between pt-4 border-t border-navy-50 dark:border-navy-800">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800 rounded-xl transition-all"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all shadow-md shadow-emerald-600/10"
              >
                {isPending ? "Creating Draft..." : "Finalize Claim Draft"}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

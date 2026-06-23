"use client";

import { useActionState, useState } from "react";
import { recordPayment, type PaymentActionState } from "@/actions/payments";
import { Plus, X, CreditCard, DollarSign, Wallet, Check } from "lucide-react";

interface Invoice {
  id: string;
  invoiceNumber: string;
  patientResponsibility: number;
  patient: {
    firstName: string;
    lastName: string;
  };
}

interface RecordPaymentModalProps {
  unpaidInvoices: Invoice[];
}

export function RecordPaymentModal({ unpaidInvoices }: RecordPaymentModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState("");
  const [state, formAction, isPending] = useActionState<PaymentActionState, FormData>(
    recordPayment,
    undefined
  );

  const activeInvoice = unpaidInvoices.find((i) => i.id === selectedInvoiceId);

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md transition-all active:scale-95"
      >
        <Plus className="w-4 h-4" /> Record Payment
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-navy-900 border border-navy-100 dark:border-navy-800 rounded-2xl p-6 md:p-8 w-full max-w-md shadow-2xl relative animate-scale-in">
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-navy-50 text-navy-450 hover:text-navy-700 dark:hover:bg-navy-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-50 dark:bg-brand-950/40 rounded-xl flex items-center justify-center text-brand-650">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-navy-950 dark:text-white">Record Transaction</h3>
                <p className="text-xs text-navy-400">Post patient payment to invoice</p>
              </div>
            </div>

            {/* Form */}
            <form action={formAction} className="space-y-4">
              {/* Unpaid Invoice Selector */}
              <div>
                <label htmlFor="invoiceId" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Outstanding Invoice
                </label>
                <select
                  id="invoiceId"
                  name="invoiceId"
                  value={selectedInvoiceId}
                  onChange={(e) => {
                    setSelectedInvoiceId(e.target.value);
                  }}
                  className="w-full px-3 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                >
                  <option value="">-- Choose Outstanding Invoice --</option>
                  {unpaidInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoiceNumber} - {inv.patient.firstName} {inv.patient.lastName} (${inv.patientResponsibility.toFixed(2)})
                    </option>
                  ))}
                </select>
                {state?.errors?.invoiceId && (
                  <p className="text-xs text-destructive mt-1 font-medium">{state.errors.invoiceId[0]}</p>
                )}
              </div>

              {/* Amount input (automatically sets value to patientResponsibility on selection) */}
              <div>
                <label htmlFor="amount" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Payment Amount
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 w-4 h-4 text-navy-400" />
                  <input
                    type="number"
                    step="0.01"
                    id="amount"
                    name="amount"
                    defaultValue={activeInvoice?.patientResponsibility || ""}
                    key={selectedInvoiceId} // force input reset on selection
                    placeholder="0.00"
                    className="w-full pl-9 pr-4 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm font-bold"
                  />
                </div>
                {state?.errors?.amount && (
                  <p className="text-xs text-destructive mt-1 font-medium">{state.errors.amount[0]}</p>
                )}
              </div>

              {/* Payment Method Selector */}
              <div>
                <label htmlFor="method" className="block text-xs font-bold text-navy-400 uppercase tracking-wider mb-2">
                  Payment Method
                </label>
                <div className="relative">
                  <Wallet className="absolute left-3 top-2.5 w-4 h-4 text-navy-400" />
                  <select
                    id="method"
                    name="method"
                    className="w-full pl-9 pr-4 py-2 bg-navy-50 dark:bg-navy-800/40 border border-navy-100 dark:border-navy-800 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-sm"
                  >
                    <option value="CARD">Credit / Debit Card</option>
                    <option value="BANK_TRANSFER">Bank Direct ACH</option>
                    <option value="CHECK">Paper Check</option>
                    <option value="CASH">Cash Payment</option>
                  </select>
                </div>
                {state?.errors?.method && (
                  <p className="text-xs text-destructive mt-1 font-medium">{state.errors.method[0]}</p>
                )}
              </div>

              {state?.message && (
                <div className="p-3 bg-destructive/10 text-destructive text-xs font-semibold rounded-xl">
                  {state.message}
                </div>
              )}

              {/* Action Buttons */}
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
                  {isPending ? "Recording..." : "Record Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

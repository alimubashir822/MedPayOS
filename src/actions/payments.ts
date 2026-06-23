"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const PaymentSchema = z.object({
  invoiceId: z.string().min(1, "Invoice selection is required"),
  amount: z.preprocess((val) => Number(val), z.number().min(1, "Amount must be greater than 0")),
  method: z.string().min(1, "Payment method is required"),
});

export type PaymentActionState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
} | undefined;

export async function recordPayment(
  _prevState: PaymentActionState,
  formData: FormData
): Promise<PaymentActionState> {
  const session = await getSession();
  if (!session) {
    return { message: "Unauthorized. Please log in again." };
  }

  const validated = PaymentSchema.safeParse({
    invoiceId: formData.get("invoiceId"),
    amount: formData.get("amount"),
    method: formData.get("method"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { invoiceId, amount, method } = validated.data;

  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      return { message: "Invoice not found." };
    }

    // Create the payment record
    await prisma.payment.create({
      data: {
        invoiceId,
        patientId: invoice.patientId,
        amount,
        method,
        status: "COMPLETED",
        transactionId: `TXN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        paidAt: new Date(),
      },
    });

    // Update parent invoice
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "PAID",
        paidAt: new Date(),
      },
    });

    // If there is an associated claim, update its status to PAID
    if (invoice.claimId) {
      await prisma.claim.update({
        where: { id: invoice.claimId },
        data: {
          status: "PAID",
          paidAt: new Date(),
        },
      });
    }

    revalidatePath("/payments");
    revalidatePath("/invoices");
    revalidatePath("/dashboard");
  } catch (error: any) {
    return { message: error.message || "An error occurred while recording the payment." };
  }

  redirect("/payments");
}

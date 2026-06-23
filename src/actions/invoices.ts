"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createInvoiceFromClaim(claimId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized. Please log in again.");

  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: { patient: true },
  });

  if (!claim) throw new Error("Claim not found");
  if (!["APPROVED", "PAID"].includes(claim.status)) {
    throw new Error("Claim must be APPROVED by insurance to generate a patient invoice.");
  }

  // Calculate patient responsibility
  const approvedAmt = claim.approvedAmount || claim.amount * 0.8;
  const patientResponsibility = claim.amount - approvedAmt;

  // Check if invoice already exists
  const existingInvoice = await prisma.invoice.findFirst({
    where: { claimId },
  });

  if (existingInvoice) {
    redirect(`/invoices/${existingInvoice.id}`);
  }

  // Generate sequential invoice number
  const invoiceCount = await prisma.invoice.count();
  const invoiceNumber = `INV-2426-${(10030 + invoiceCount).toString()}`;

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber,
      patientId: claim.patientId,
      claimId: claim.id,
      subtotal: claim.amount,
      insuranceCoverage: approvedAmt,
      patientResponsibility,
      total: patientResponsibility,
      status: "SENT",
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days due
    },
  });

  revalidatePath(`/claims/${claimId}`);
  revalidatePath("/invoices");
  redirect(`/invoices/${invoice.id}`);
}

export async function sendInvoice(invoiceId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "SENT",
    },
  });

  revalidatePath(`/invoices/${invoiceId}`);
  revalidatePath("/invoices");
}

export async function cancelInvoice(invoiceId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: "CANCELLED",
    },
  });

  revalidatePath(`/invoices/${invoiceId}`);
  revalidatePath("/invoices");
}

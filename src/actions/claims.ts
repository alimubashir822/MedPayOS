"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const ClaimSchema = z.object({
  patientId: z.string().min(1, "Patient is required"),
  providerId: z.string().min(1, "Provider is required"),
  diagnosisCode: z.string().min(2, "ICD-10 Diagnosis code is required"),
  procedureCode: z.string().min(2, "CPT Procedure code is required"),
  amount: z.preprocess((val) => Number(val), z.number().min(1, "Amount must be greater than 0")),
  notes: z.string().optional(),
});

export type ClaimActionState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
} | undefined;

export async function createClaim(
  _prevState: ClaimActionState,
  formData: FormData
): Promise<ClaimActionState> {
  const session = await getSession();
  if (!session) {
    return { message: "Unauthorized. Please log in again." };
  }

  // Get active clinic
  const clinic = await prisma.clinic.findFirst({
    where: { organizationId: session.organizationId },
  });

  if (!clinic) {
    return { message: "No active clinic found for your organization." };
  }

  const validated = ClaimSchema.safeParse({
    patientId: formData.get("patientId"),
    providerId: formData.get("providerId"),
    diagnosisCode: formData.get("diagnosisCode"),
    procedureCode: formData.get("procedureCode"),
    amount: formData.get("amount"),
    notes: formData.get("notes"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { patientId, providerId, diagnosisCode, procedureCode, amount } = validated.data;

  // Retrieve patient to fetch insurance plan
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient) {
    return { message: "Patient not found." };
  }

  // Generate sequential claim number
  const claimCount = await prisma.claim.count();
  const claimNumber = `CL${(10020 + claimCount).toString()}`;

  try {
    const claim = await prisma.claim.create({
      data: {
        claimNumber,
        patientId,
        providerId,
        clinicId: clinic.id,
        insurancePlanId: patient.insurancePlanId,
        status: "DRAFT",
        diagnosisCode,
        procedureCode,
        amount,
      },
    });

    // Create a matching claim line item
    await prisma.claimItem.create({
      data: {
        claimId: claim.id,
        procedureCode,
        description: `Procedure ${procedureCode} Office Visit`,
        quantity: 1,
        unitPrice: amount,
        total: amount,
      },
    });

    // Revalidate paths
    revalidatePath("/claims");
  } catch (error: any) {
    return { message: error.message || "An error occurred while creating the claim." };
  }

  redirect("/claims");
}

export async function submitClaim(claimId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const claim = await prisma.claim.update({
    where: { id: claimId },
    data: {
      status: "SUBMITTED",
      submittedAt: new Date(),
    },
  });

  // Simulated AI response triggering: wait 3 seconds, then auto-process
  // In real dev this could be a background job. For SQLite we'll update directly.
  setTimeout(async () => {
    try {
      // Simulate random insurance decision: 85% approved, 15% denied
      const isApproved = Math.random() > 0.15;
      const status = isApproved ? "APPROVED" : "DENIED";
      const approvedAmount = isApproved ? claim.amount * 0.8 : null;
      const denialReason = isApproved
        ? null
        : "Missing procedure documentation. Clinical notes required for this procedure code.";

      await prisma.claim.update({
        where: { id: claimId },
        data: {
          status,
          processedAt: new Date(),
          approvedAmount,
          denialReason,
        },
      });

      // If approved, trigger invoice generation automatically
      if (isApproved && approvedAmount) {
        const patientResponsibility = claim.amount - approvedAmount;
        await prisma.invoice.create({
          data: {
            invoiceNumber: `INV-2426-${Math.floor(1000 + Math.random() * 9000).toString()}`,
            patientId: claim.patientId,
            claimId: claim.id,
            subtotal: claim.amount,
            insuranceCoverage: approvedAmount,
            patientResponsibility,
            total: patientResponsibility,
            status: "SENT",
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days due
          },
        });
      }
    } catch (e) {
      console.error("AI automated transition error", e);
    }
  }, 1000);

  revalidatePath(`/claims/${claimId}`);
  revalidatePath("/claims");
  revalidatePath("/dashboard");
}

export async function appealClaim(claimId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  await prisma.claim.update({
    where: { id: claimId },
    data: {
      status: "APPEALED",
      denialReason: null, // Clear denial reason on appeal
    },
  });

  revalidatePath(`/claims/${claimId}`);
  revalidatePath("/claims");
}

export async function voidClaim(claimId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  await prisma.claim.update({
    where: { id: claimId },
    data: {
      status: "DRAFT",
    },
  });

  revalidatePath(`/claims/${claimId}`);
  revalidatePath("/claims");
}

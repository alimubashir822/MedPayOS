"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const PatientSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(1, "Phone number is required"),
  gender: z.string().min(1, "Gender selection is required"),
  insurancePlanId: z.string().min(1, "Insurance plan selection is required"),
});

export type PatientActionState = {
  errors?: Record<string, string[]>;
  message?: string;
  success?: boolean;
} | undefined;

export async function createPatient(
  _prevState: PatientActionState,
  formData: FormData
): Promise<PatientActionState> {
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

  const validated = PatientSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    gender: formData.get("gender"),
    insurancePlanId: formData.get("insurancePlanId"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { firstName, lastName, email, phone, gender, insurancePlanId } = validated.data;

  try {
    await prisma.patient.create({
      data: {
        firstName,
        lastName,
        email,
        phone,
        gender,
        insurancePlanId,
        clinicId: clinic.id,
      },
    });

    revalidatePath("/patients");
  } catch (error: any) {
    return { message: error.message || "An error occurred while creating the patient record." };
  }

  redirect("/patients");
}

"use server";

import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";

const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const RegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  organizationName: z.string().min(2, "Organization name is required"),
});

export type AuthState = {
  errors?: Record<string, string[]>;
  message?: string;
} | undefined;

export async function login(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const validated = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { email, password } = validated.data;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return { message: "Invalid email or password" };
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return { message: "Invalid email or password" };
  }

  await createSession(user);
  redirect("/dashboard");
}

export async function register(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const validated = RegisterSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    organizationName: formData.get("organizationName"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { name, email, password, organizationName } = validated.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { message: "An account with this email already exists" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const slug = organizationName
    .toLowerCase()
    .replace(/[^\w ]+/g, "")
    .replace(/ +/g, "-");

  const org = await prisma.organization.create({
    data: {
      name: organizationName,
      slug: `${slug}-${Date.now().toString(36)}`,
    },
  });

  const clinic = await prisma.clinic.create({
    data: {
      name: `${organizationName} - Main Clinic`,
      organizationId: org.id,
    },
  });

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: "OWNER",
      organizationId: org.id,
    },
  });

  // Create some sample data for the new clinic
  await createSampleData(clinic.id, user.id);

  await createSession(user);
  redirect("/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

// Create sample data for demo purposes
async function createSampleData(clinicId: string, _userId: string) {
  // Create insurance plans
  const insurancePlans = await Promise.all([
    prisma.insurancePlan.create({
      data: { name: "Aetna Premium", provider: "Aetna", policyNumber: "AET-100234", coveragePercent: 80, deductible: 500, maxCoverage: 150000 },
    }),
    prisma.insurancePlan.create({
      data: { name: "Blue Cross PPO", provider: "Blue Cross Blue Shield", policyNumber: "BCBS-200456", coveragePercent: 85, deductible: 300, maxCoverage: 200000 },
    }),
    prisma.insurancePlan.create({
      data: { name: "UnitedHealth Choice", provider: "UnitedHealthcare", policyNumber: "UHC-300789", coveragePercent: 75, deductible: 750, maxCoverage: 100000 },
    }),
    prisma.insurancePlan.create({
      data: { name: "Cigna Connect", provider: "Cigna", policyNumber: "CIG-400123", coveragePercent: 70, deductible: 1000, maxCoverage: 120000 },
    }),
  ]);

  // Create providers
  const providers = await Promise.all([
    prisma.provider.create({
      data: { firstName: "Dr. Sarah", lastName: "Johnson", specialty: "General Practice", npi: `NPI${Date.now()}1`, clinicId },
    }),
    prisma.provider.create({
      data: { firstName: "Dr. Michael", lastName: "Chen", specialty: "Cardiology", npi: `NPI${Date.now()}2`, clinicId },
    }),
    prisma.provider.create({
      data: { firstName: "Dr. Emily", lastName: "Rodriguez", specialty: "Dermatology", npi: `NPI${Date.now()}3`, clinicId },
    }),
    prisma.provider.create({
      data: { firstName: "Dr. James", lastName: "Wilson", specialty: "Orthopedics", npi: `NPI${Date.now()}4`, clinicId },
    }),
  ]);

  // Create patients
  const patients = await Promise.all([
    prisma.patient.create({
      data: { firstName: "John", lastName: "Smith", email: "john.smith@email.com", phone: "(555) 123-4567", gender: "Male", insurancePlanId: insurancePlans[0].id, clinicId },
    }),
    prisma.patient.create({
      data: { firstName: "Sarah", lastName: "Williams", email: "sarah.w@email.com", phone: "(555) 234-5678", gender: "Female", insurancePlanId: insurancePlans[1].id, clinicId },
    }),
    prisma.patient.create({
      data: { firstName: "Robert", lastName: "Davis", email: "rob.davis@email.com", phone: "(555) 345-6789", gender: "Male", insurancePlanId: insurancePlans[2].id, clinicId },
    }),
    prisma.patient.create({
      data: { firstName: "Emily", lastName: "Brown", email: "emily.b@email.com", phone: "(555) 456-7890", gender: "Female", insurancePlanId: insurancePlans[0].id, clinicId },
    }),
    prisma.patient.create({
      data: { firstName: "Michael", lastName: "Johnson", email: "m.johnson@email.com", phone: "(555) 567-8901", gender: "Male", insurancePlanId: insurancePlans[3].id, clinicId },
    }),
    prisma.patient.create({
      data: { firstName: "Lisa", lastName: "Anderson", email: "lisa.a@email.com", phone: "(555) 678-9012", gender: "Female", insurancePlanId: insurancePlans[1].id, clinicId },
    }),
    prisma.patient.create({
      data: { firstName: "David", lastName: "Martinez", email: "d.martinez@email.com", phone: "(555) 789-0123", gender: "Male", insurancePlanId: insurancePlans[2].id, clinicId },
    }),
    prisma.patient.create({
      data: { firstName: "Jennifer", lastName: "Taylor", email: "j.taylor@email.com", phone: "(555) 890-1234", gender: "Female", insurancePlanId: insurancePlans[3].id, clinicId },
    }),
  ]);

  // Create claims with various statuses
  const statuses = ["APPROVED", "APPROVED", "APPROVED", "PAID", "PAID", "SUBMITTED", "PROCESSING", "DENIED", "DRAFT", "APPEALED"];
  const diagnosisCodes = ["J06.9", "M54.5", "E11.9", "I10", "K21.0", "J45.909", "M79.3", "R51.9"];
  const procedureCodes = ["99213", "99214", "99215", "99203", "99204", "36415", "71046", "93000"];

  const claims = [];
  for (let i = 0; i < 20; i++) {
    const patient = patients[i % patients.length];
    const provider = providers[i % providers.length];
    const status = statuses[i % statuses.length];
    const amount = Math.floor(Math.random() * 3000) + 200;
    const now = new Date();
    const createdAt = new Date(now.getTime() - Math.random() * 90 * 24 * 60 * 60 * 1000);

    const claim = await prisma.claim.create({
      data: {
        claimNumber: `CL${(10000 + i).toString()}`,
        patientId: patient.id,
        providerId: provider.id,
        clinicId,
        insurancePlanId: patient.insurancePlanId,
        status,
        diagnosisCode: diagnosisCodes[i % diagnosisCodes.length],
        procedureCode: procedureCodes[i % procedureCodes.length],
        amount,
        approvedAmount: status === "APPROVED" || status === "PAID" ? amount * 0.8 : null,
        denialReason: status === "DENIED" ? "Missing procedure documentation. Clinical notes required for this procedure code." : null,
        submittedAt: status !== "DRAFT" ? new Date(createdAt.getTime() + 86400000) : null,
        processedAt: ["APPROVED", "DENIED", "PAID"].includes(status) ? new Date(createdAt.getTime() + 86400000 * 5) : null,
        paidAt: status === "PAID" ? new Date(createdAt.getTime() + 86400000 * 14) : null,
        createdAt,
      },
    });
    claims.push(claim);

    // Create claim items
    await prisma.claimItem.create({
      data: {
        claimId: claim.id,
        procedureCode: procedureCodes[i % procedureCodes.length],
        description: ["Office Visit", "Comprehensive Exam", "Blood Work", "X-Ray", "ECG", "Follow-up Visit"][i % 6],
        quantity: 1,
        unitPrice: amount,
        total: amount,
      },
    });
  }

  // Create invoices
  for (let i = 0; i < 12; i++) {
    const patient = patients[i % patients.length];
    const claim = claims[i % claims.length];
    const subtotal = claim.amount;
    const insuranceCoverage = subtotal * 0.75;
    const patientResponsibility = subtotal - insuranceCoverage;
    const statusOptions = ["PAID", "PAID", "SENT", "OVERDUE", "DRAFT", "VIEWED"];
    const status = statusOptions[i % statusOptions.length];

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-2426-${(1000 + i).toString()}`,
        patientId: patient.id,
        claimId: claim.id,
        subtotal,
        insuranceCoverage,
        patientResponsibility,
        total: patientResponsibility,
        status,
        dueDate: new Date(Date.now() + (i - 3) * 7 * 24 * 60 * 60 * 1000),
        paidAt: status === "PAID" ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) : null,
        createdAt: new Date(Date.now() - (15 - i) * 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Create payment for paid invoices
    if (status === "PAID") {
      await prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          patientId: patient.id,
          amount: patientResponsibility,
          method: ["CARD", "INSURANCE", "CHECK", "BANK_TRANSFER"][i % 4],
          status: "COMPLETED",
          transactionId: `TXN-${Date.now()}-${i}`,
          paidAt: invoice.paidAt,
        },
      });
    }
  }

  // Create additional payments
  for (let i = 0; i < 5; i++) {
    const patient = patients[i % patients.length];
    await prisma.payment.create({
      data: {
        patientId: patient.id,
        amount: Math.floor(Math.random() * 500) + 100,
        method: "CARD",
        status: "PENDING",
        createdAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // Create AI insights
  await Promise.all([
    prisma.aIInsight.create({
      data: {
        clinicId,
        type: "REVENUE_LEAK",
        title: "Revenue Loss from Delayed Claims",
        description: "Your clinic lost approximately $18,000 this month due to delayed claim submissions. 12 claims were submitted more than 7 days after the patient visit.",
        severity: "CRITICAL",
        data: JSON.stringify({ amount: 18000, affectedClaims: 12 }),
      },
    }),
    prisma.aIInsight.create({
      data: {
        clinicId,
        type: "DENIAL_PATTERN",
        title: "High Denial Rate for Cardiology Claims",
        description: "Cardiology claims have a 35% denial rate this quarter, primarily due to missing pre-authorization. Consider implementing pre-auth checks in your workflow.",
        severity: "WARNING",
        data: JSON.stringify({ denialRate: 35, department: "Cardiology" }),
      },
    }),
    prisma.aIInsight.create({
      data: {
        clinicId,
        type: "PAYMENT_TREND",
        title: "Patient Payment Collection Improving",
        description: "Patient payment collection has improved by 15% over the last 3 months. Average days to payment decreased from 45 to 32 days.",
        severity: "INFO",
        data: JSON.stringify({ improvement: 15, avgDays: 32 }),
      },
    }),
    prisma.aIInsight.create({
      data: {
        clinicId,
        type: "CLAIM_DELAY",
        title: "5 Claims Pending Over 30 Days",
        description: "5 submitted claims have been in processing for over 30 days with no response from insurers. Consider following up with Aetna (3 claims) and UnitedHealthcare (2 claims).",
        severity: "WARNING",
        data: JSON.stringify({ pendingClaims: 5, insurers: ["Aetna", "UnitedHealthcare"] }),
      },
    }),
  ]);
}

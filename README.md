# MedPayOS — Intelligent Healthcare Revenue Cycle Management (RCM) Operating System

MedPayOS is a premium, enterprise-grade financial operating system for modern healthcare networks. Unlike basic billing trackers that merely log payments and invoices, MedPayOS actively prevents medical claim rejections, visualizes billing lifecycles, and recovers lost clinic revenue using advanced intelligence audits.

---

## 🚀 Key Platform Features

### 1. 4 Specialized User Dashboards
*   **Clinic Owner View**: Macro-level financial intelligence tracking monthly revenue ($450k), outstanding AR balances ($35k), and 60-day predicted collection forecasts alongside multi-location organizational trees.
*   **Billing Team View**: Operational task manager showing pending claims queues, interactive claim scrubber boards, live triggers from the workflow automation engine, and the **AI Denial Management Center** tracking resubmission targets ($42k).
*   **Provider (Practitioner) View**: Integrates clinical chart checklist indicators, documentation compliance audit tables, and the **Interactive AI Coding Assistant** suggest CPT/ICD code simulator.
*   **Patient Billing Portal View**: Displays itemized ledger sheets, insurance coverages ($1,200), patient responsibility balances ($350), and the **Interactive Payment Plan Calculator** with 0% APR installment sliders.

### 2. Smart Claims Lifecycle Scrubber
Before claims are submitted to clearinghouses, the **AI Claim Scrubber** runs compliance checks (validating NPI status, verifying active insurance coverage, and mapping ICD-10 diagnosis matching to procedure codes) to calculate a Pre-Submission Claim Success Score (e.g. 94%), detailing warnings and document attachment recommendations.

### 3. Settings, Compliance, and Integrations
*   **HIPAA Compliance Audit Logs**: Visual history tracking administrative actions (invoice edits, notes signings, claim submissions) alongside actor names, IP addresses, and logs timestamps.
*   **Clearinghouse & App Connectors Hub**: Integrates EHR connections (Epic Systems), Stripe payments sync, QuickBooks Online exports, and Twilio SMS collection gateways.

---

## 🛠️ Technology Stack
*   **Framework**: Next.js 16 (App Router) & React 19.
*   **Styling**: Tailwind CSS v4 featuring dark-mode glassmorphic aesthetics.
*   **Database**: SQLite with Prisma ORM.
*   **Session Security**: jose edge-safe JSON Web Tokens (JWT) protecting `/dashboard/*` routes via the isolated Next.js Proxy protector.

---

## 📂 Database Entity Models
Prisma manages 15 structured models in the relational database:
*   `User` & `Organization` — Clinic authentication and enterprise workspace mapping.
*   `Clinic` — Clinic location profiles. Supports multi-location groups.
*   `Patient` & `Provider` — Patient demographics and practitioner credentials (NPI, Specialty).
*   `InsurancePlan` — Policy numbers, co-pay coverages (%), and deductibles.
*   `Claim` & `ClaimItem` — Medical encounters, procedure/diagnosis compliance codes, status history, and scrubber audit recommendations.
*   `Invoice` & `Payment` — Patient balances, insurance payments, transaction methods (Stripe, check), and installment payment plans.
*   `AIInsight` & `Report` — Aggregated billing leak audits and generated CFO financial reports.
*   `AuditLog` & `Notification` — HIPAA logs and real-time scrubber trigger events.

---

## 💻 Developer Installation & Run Commands

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Database Migrations & Seeds
Initialize SQLite databases and automatically seed clinic locations, patient charts, and claims data:
```bash
npx prisma db push
```

### 3. Run Developer Environment
Launch the Next.js local compilation server:
```bash
npm run dev
```

### 4. Code Compilation & Build Checks
Validate type-safety compilation and Next.js bundle optimization:
```bash
# Typecheck validation
npx tsc --noEmit

# Production static optimization build
npm run build
```

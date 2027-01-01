"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FilePlus2,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Percent,
  ReceiptText,
  Save,
  Search,
  School,
  ShieldCheck,
  UsersRound,
  XCircle,
} from "lucide-react";
import { usePlatform } from "@/context/platform-context";
import { formatCurrency } from "@/lib/utils";
import { getPlatformBillingPeriod } from "@/lib/platform-billing";
import type {
  InstitutionType,
  PlatformSubscriptionInvoice,
  SubscriptionCadence,
} from "@/types/campus";

const today = () => new Date().toISOString().slice(0, 10);

const initialDueDate = () => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 14);
  return date.toISOString().slice(0, 10);
};

const invoiceStatus = (invoice: { status: "PENDING" | "PAID"; dueDate: string }) => {
  if (invoice.status === "PAID") return "PAID";
  return invoice.dueDate < today() ? "OVERDUE" : "DUE";
};

const statusClass = (status: string) => status === "PAID"
  ? "text-emerald-300"
  : status === "OVERDUE"
    ? "text-rose-300"
    : "text-amber-300";

type AdminSection = "dashboard" | "transactions" | "institutions" | "users" | "billing";

const adminSections: Array<{ id: AdminSection; label: string; Icon: typeof LayoutDashboard }> = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", Icon: ReceiptText },
  { id: "institutions", label: "Institutions", Icon: School },
  { id: "users", label: "Users", Icon: UsersRound },
  { id: "billing", label: "Commission & Subscription", Icon: Percent },
];

export function PlatformAdminDashboardView({ onLogout }: { onLogout: () => void }) {
  const {
    currentUser,
    institutions,
    platformSubscriptionPrices,
    platformCommissionRates,
    platformRegistrationPricing,
    platformSubscriptionInvoices,
    platformRegistrationInvoices,
    updatePlatformSubscriptionPrice,
    updatePlatformCommissionRate,
    updatePlatformRegistrationPricing,
    createPlatformSubscriptionInvoice,
    markPlatformSubscriptionInvoicePaid,
    reviewInstitutionKyc,
    markPlatformRegistrationInvoicePaid,
  } = usePlatform();
  const [settingsDraft, setSettingsDraft] = useState(() => ({
    SCHOOL: {
      MONTHLY: {
        price: String(platformSubscriptionPrices.SCHOOL.MONTHLY || ""),
        commission: String(platformCommissionRates.SCHOOL.MONTHLY || ""),
      },
      YEARLY: {
        price: String(platformSubscriptionPrices.SCHOOL.YEARLY || ""),
        commission: String(platformCommissionRates.SCHOOL.YEARLY || ""),
      },
      registrationFee: String(platformRegistrationPricing.SCHOOL.amount || ""),
      gstRate: String(platformRegistrationPricing.SCHOOL.gstRate),
    },
    COLLEGE: {
      MONTHLY: {
        price: String(platformSubscriptionPrices.COLLEGE.MONTHLY || ""),
        commission: String(platformCommissionRates.COLLEGE.MONTHLY || ""),
      },
      YEARLY: {
        price: String(platformSubscriptionPrices.COLLEGE.YEARLY || ""),
        commission: String(platformCommissionRates.COLLEGE.YEARLY || ""),
      },
      registrationFee: String(platformRegistrationPricing.COLLEGE.amount || ""),
      gstRate: String(platformRegistrationPricing.COLLEGE.gstRate),
    },
  }));
  const [dueDate, setDueDate] = useState(initialDueDate);
  const [paymentReferences, setPaymentReferences] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [expandedInstitutionId, setExpandedInstitutionId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<AdminSection>("dashboard");
  const [notice, setNotice] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  const filteredInstitutions = institutions.filter((institution) =>
    `${institution.displayName} ${institution.name} ${institution.id} ${institution.city} ${institution.state}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );
  const allInvoices = [...platformRegistrationInvoices, ...platformSubscriptionInvoices];
  const paidInvoices = allInvoices.filter((invoice) => invoice.status === "PAID");
  const unpaidInvoices = allInvoices.filter((invoice) => invoice.status !== "PAID");
  const overdueInvoices = unpaidInvoices.filter((invoice) => invoiceStatus(invoice) === "OVERDUE");
  const outstandingTotal = unpaidInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const overdueTotal = overdueInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const collectedTotal = paidInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const pendingKycCount = institutions.filter((institution) => institution.kycStatus === "PENDING").length;
  const activeCount = institutions.filter((institution) => institution.status === "ACTIVE").length;
  const schoolCount = institutions.filter((institution) => institution.type === "SCHOOL").length;
  const collegeCount = institutions.filter((institution) => institution.type === "COLLEGE").length;
  const summaryCards = [
    { label: "Registered institutions", value: institutions.length, Icon: Building2, color: "text-indigo-300" },
    { label: "Schools", value: schoolCount, Icon: Building2, color: "text-sky-300" },
    { label: "Colleges", value: collegeCount, Icon: Building2, color: "text-violet-300" },
    { label: "KYC reviews pending", value: pendingKycCount, Icon: FileCheck2, color: "text-amber-300" },
    { label: "Active campuses", value: activeCount, Icon: CheckCircle2, color: "text-emerald-300" },
    { label: "Invoices paid", value: paidInvoices.length, Icon: BadgeCheck, color: "text-emerald-300" },
    { label: "Outstanding", value: formatCurrency(outstandingTotal), Icon: CreditCard, color: "text-amber-300" },
    { label: "Overdue", value: formatCurrency(overdueTotal), Icon: AlertTriangle, color: "text-rose-300" },
  ];

  const saveSettings = (institutionType: InstitutionType) => {
    const draft = settingsDraft[institutionType];
    const monthlyPrice = draft.MONTHLY.price.trim() ? Number(draft.MONTHLY.price) : 0;
    const yearlyPrice = draft.YEARLY.price.trim() ? Number(draft.YEARLY.price) : 0;
    const monthlyCommission = draft.MONTHLY.commission.trim() ? Number(draft.MONTHLY.commission) : 0;
    const yearlyCommission = draft.YEARLY.commission.trim() ? Number(draft.YEARLY.commission) : 0;
    const registrationFee = draft.registrationFee.trim() ? Number(draft.registrationFee) : 0;
    const gstRate = draft.gstRate.trim() ? Number(draft.gstRate) : 0;
    const amounts = [monthlyPrice, yearlyPrice, registrationFee];
    const rates = [monthlyCommission, yearlyCommission, gstRate];

    if (
      amounts.some((amount) => !Number.isFinite(amount) || amount < 0) ||
      rates.some((rate) => !Number.isFinite(rate) || rate < 0 || rate > 100)
    ) {
      setNotice({ message: "Prices must be non-negative, and commission / GST rates must be between 0 and 100%.", tone: "error" });
      return;
    }

    const saved = [
      updatePlatformSubscriptionPrice(institutionType, "MONTHLY", monthlyPrice),
      updatePlatformSubscriptionPrice(institutionType, "YEARLY", yearlyPrice),
      updatePlatformCommissionRate(institutionType, "MONTHLY", monthlyCommission),
      updatePlatformCommissionRate(institutionType, "YEARLY", yearlyCommission),
      updatePlatformRegistrationPricing(institutionType, registrationFee, gstRate),
    ].every(Boolean);

    setNotice(saved
      ? { message: `${institutionType === "SCHOOL" ? "School" : "College"} fees, GST, and commission settings saved.`, tone: "success" }
      : { message: "Billing settings could not be saved.", tone: "error" });
  };

  const hasOverlappingInvoice = (institutionId: string, cadence: SubscriptionCadence) => {
    const period = getPlatformBillingPeriod(cadence);
    return platformSubscriptionInvoices.some((invoice) =>
      invoice.institutionId === institutionId &&
      invoice.periodStart <= period.end &&
      invoice.periodEnd >= period.start
    );
  };

  const createSubscriptionInvoice = (
    institutionId: string,
    institutionType: InstitutionType,
    cadence: SubscriptionCadence
  ) => {
    if (platformSubscriptionPrices[institutionType][cadence] <= 0) {
      setNotice({ message: `Set a ${cadence.toLowerCase()} ${institutionType.toLowerCase()} plan price first.`, tone: "error" });
      return;
    }
    if (hasOverlappingInvoice(institutionId, cadence)) {
      setNotice({ message: "An invoice already exists for this institution and current billing period.", tone: "error" });
      return;
    }
    const invoice = createPlatformSubscriptionInvoice(institutionId, cadence, dueDate);
    setNotice(invoice
      ? { message: `${cadence === "MONTHLY" ? "Monthly" : "Yearly"} subscription invoice created.`, tone: "success" }
      : { message: "Invoice could not be created. Check the campus status and due date.", tone: "error" });
  };

  const reviewKyc = (institutionId: string, decision: "APPROVED" | "REJECTED") => {
    const saved = reviewInstitutionKyc(institutionId, decision, dueDate);
    setNotice(saved
      ? {
        message: decision === "APPROVED"
          ? "KYC approved. A GST-inclusive registration fee invoice has been issued."
          : "KYC review marked as rejected.",
        tone: "success",
      }
      : {
        message: decision === "APPROVED"
          ? "Set a registration fee above zero and a valid due date before approving KYC."
          : "KYC status could not be updated.",
        tone: "error",
      });
  };

  const recordRegistrationPayment = (invoiceId: string) => {
    const saved = markPlatformRegistrationInvoicePaid(invoiceId, paymentReferences[invoiceId]);
    setNotice(saved
      ? { message: "Registration payment recorded. The KYC-approved campus is now active for student enrollment.", tone: "success" }
      : { message: "Registration payment could not be recorded.", tone: "error" });
  };

  const recordSubscriptionPayment = (invoice: PlatformSubscriptionInvoice) => {
    const saved = markPlatformSubscriptionInvoicePaid(invoice.id, paymentReferences[invoice.id]);
    setNotice(saved
      ? { message: `Subscription payment recorded for ${invoice.id}.`, tone: "success" }
      : { message: `Payment for ${invoice.id} could not be recorded.`, tone: "error" });
  };

  const renderSettingsEditor = (institutionType: InstitutionType) => {
    const label = institutionType === "SCHOOL" ? "School" : "College";
    const draft = settingsDraft[institutionType];
    return (
      <section key={institutionType} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">{label} billing plan</h2>
            <p className="mt-1 text-xs text-slate-400">Set recurring prices, platform commission, and the one-time registration fee.</p>
          </div>
          <Building2 className="h-5 w-5 text-indigo-400" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["MONTHLY", "YEARLY"] as const).map((cadence) => (
            <div key={cadence} className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <h3 className="text-xs font-semibold text-slate-200">{cadence === "MONTHLY" ? "Monthly plan" : "Yearly plan"}</h3>
              <label className="block space-y-1 text-[11px] text-slate-400">
                Subscription price (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft[cadence].price}
                  onChange={(event) => setSettingsDraft((previous) => ({
                    ...previous,
                    [institutionType]: {
                      ...previous[institutionType],
                      [cadence]: { ...previous[institutionType][cadence], price: event.target.value },
                    },
                  }))}
                  placeholder="Not set"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                />
              </label>
              <label className="block space-y-1 text-[11px] text-slate-400">
                Commission added to invoice (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={draft[cadence].commission}
                  onChange={(event) => setSettingsDraft((previous) => ({
                    ...previous,
                    [institutionType]: {
                      ...previous[institutionType],
                      [cadence]: { ...previous[institutionType][cadence], commission: event.target.value },
                    },
                  }))}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                />
              </label>
              <p className="text-[10px] text-slate-500">
                Saved: {formatCurrency(platformSubscriptionPrices[institutionType][cadence])} + {platformCommissionRates[institutionType][cadence]}% commission
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-[11px] text-slate-400">
            One-time registration fee (₹)
            <input
              type="number"
              min="0"
              step="0.01"
              value={draft.registrationFee}
              onChange={(event) => setSettingsDraft((previous) => ({
                ...previous,
                [institutionType]: { ...previous[institutionType], registrationFee: event.target.value },
              }))}
              placeholder="Not set"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
            />
          </label>
          <label className="space-y-1 text-[11px] text-slate-400">
            Registration fee GST (%)
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={draft.gstRate}
              onChange={(event) => setSettingsDraft((previous) => ({
                ...previous,
                [institutionType]: { ...previous[institutionType], gstRate: event.target.value },
              }))}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
            />
            <span className="block text-[10px] text-slate-500">
              Saved: {formatCurrency(platformRegistrationPricing[institutionType].amount)} + {platformRegistrationPricing[institutionType].gstRate}% GST
            </span>
          </label>
        </div>
        <button
          type="button"
          onClick={() => saveSettings(institutionType)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <Save className="h-3.5 w-3.5" /> Save {label} Plan
        </button>
      </section>
    );
  };

  return (
    <div className="platform-admin space-y-6">
      <div className="grid items-start gap-5 min-[600px]:grid-cols-[14rem_minmax(0,1fr)]">
        <aside className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-3 min-[600px]:sticky min-[600px]:top-28 min-[600px]:h-[calc(100vh-8rem)] min-[600px]:min-h-[18rem] min-[600px]:overflow-hidden">
          <div className="mb-3 flex shrink-0 items-center gap-2 border-b border-slate-800 px-2 pb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 text-sm font-black text-white shadow-lg shadow-indigo-600/30">
              CX
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-white">CAMCONX</p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-indigo-400">Admin Console</p>
            </div>
          </div>
          <nav aria-label="Platform admin sections" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
            {adminSections.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={activeSection === id ? "page" : undefined}
                onClick={() => setActiveSection(id)}
                className={`flex min-h-12 w-full shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                  activeSection === id
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="mt-3 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOut className="h-5 w-5 shrink-0" />
              Secure Log Out
            </button>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
      <header className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-sm">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500" />
        <div className="p-6">
          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
            CAMCONX · Global Platform Administration
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white">Platform Control Center</h1>
          <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-400">
            Review complete institution profiles and KYC, configure registration fees with GST and recurring plans with commission, and reconcile received payments.
          </p>
          <p className="mt-3 text-[10px] text-amber-400">
            Demo mode: records are in memory, selected document names are not uploaded, and payment entries only update demo status. No payment gateway or live tax invoice is connected.
          </p>
        </div>
      </header>

      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-xl border p-3 text-xs ${
            notice.tone === "error"
              ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {notice.message}
        </div>
      )}

      {activeSection === "dashboard" && (
        <>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map(({ label, value, Icon, color }) => (
          <div key={label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              {label}
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div className="mt-3 text-xl font-bold text-white">{value}</div>
          </div>
        ))}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:col-span-2 xl:col-span-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            Collected to date <IndianRupee className="h-4 w-4 text-emerald-300" />
          </div>
          <div className="mt-2 text-xl font-bold text-emerald-300">{formatCurrency(collectedTotal)}</div>
        </div>
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setActiveSection("institutions")}
          className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-indigo-500/50"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">KYC review queue</h2>
            <ShieldCheck className="h-4 w-4 text-amber-300" />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {pendingKycCount} institution{pendingKycCount === 1 ? "" : "s"} waiting for document review.
          </p>
          <span className="mt-3 inline-block text-xs font-semibold text-indigo-300">Review institutions →</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSection("transactions")}
          className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-indigo-500/50"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Payments to reconcile</h2>
            <ReceiptText className="h-4 w-4 text-emerald-300" />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {unpaidInvoices.length} unpaid invoice{unpaidInvoices.length === 1 ? "" : "s"} totaling {formatCurrency(outstandingTotal)}.
          </p>
          <span className="mt-3 inline-block text-xs font-semibold text-indigo-300">View transactions →</span>
        </button>
      </section>
        </>
      )}

      {activeSection === "billing" && (
        <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white">Commission & Subscription Plans</h2>
          <p className="mt-1 text-xs text-slate-400">
            Configure monthly and yearly prices and the commission percentage included in each subscription invoice.
          </p>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
        {renderSettingsEditor("SCHOOL")}
        {renderSettingsEditor("COLLEGE")}
        </div>
        </section>
      )}

      {activeSection === "institutions" && (
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-sm font-bold text-white">Institution Directory & KYC Review</h2>
            <p className="mt-1 text-xs text-slate-400">
              Review organization details and documents. KYC approval issues the GST-inclusive registration invoice; payment activates student enrollment.
            </p>
          </div>
          <label className="space-y-1 text-xs text-slate-400">
            Invoice due date
            <input
              type="date"
              min={today()}
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="block rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
            />
          </label>
        </div>
        <label className="relative block">
          <span className="sr-only">Search institutions</span>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, city, state, or CAM institution ID..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white"
          />
        </label>
        <div className="space-y-2">
          {filteredInstitutions.map((institution) => {
            const hasMonthlyInvoice = hasOverlappingInvoice(institution.id, "MONTHLY");
            const hasYearlyInvoice = hasOverlappingInvoice(institution.id, "YEARLY");
            const expanded = expandedInstitutionId === institution.id;
            const kycStatus = institution.kycStatus || (institution.status === "ACTIVE" ? "APPROVED" : "PENDING");
            return (
              <article key={institution.id} className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70">
                <div className="flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedInstitutionId(expanded ? null : institution.id)}
                    className="min-w-0 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-white">{institution.displayName}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                        institution.type === "SCHOOL" ? "bg-sky-500/10 text-sky-300" : "bg-indigo-500/10 text-indigo-300"
                      }`}>{institution.type}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                        institution.status === "ACTIVE"
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "bg-amber-500/10 text-amber-300"
                      }`}>{institution.status === "ACTIVE" ? "ACTIVE · ENROLLMENT OPEN" : institution.status === "APPROVED" ? "KYC APPROVED · FEE DUE" : "ONBOARDING LOCKED"}</span>
                      <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] text-slate-300">KYC {kycStatus.replace("_", " ")}</span>
                    </div>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {institution.id} · {institution.boardOrAffiliation} · {institution.city}, {institution.state}
                    </div>
                    <div className="mt-1 text-[10px] text-slate-500">
                      {institution.stats.students} students · {institution.stats.faculty} faculty · {institution.authorityName || "Administrator contact not provided"}
                    </div>
                  </button>
                  <div className="flex flex-wrap gap-2">
                    {kycStatus === "PENDING" && (
                      <>
                        <button
                          type="button"
                          onClick={() => reviewKyc(institution.id, "APPROVED")}
                          disabled={platformRegistrationPricing[institution.type].amount <= 0}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                          title={platformRegistrationPricing[institution.type].amount <= 0 ? "Set a registration fee before approving KYC" : undefined}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> Approve KYC & Issue Fee
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewKyc(institution.id, "REJECTED")}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-rose-500"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      disabled={institution.status !== "ACTIVE" || hasMonthlyInvoice || platformSubscriptionPrices[institution.type].MONTHLY <= 0}
                      onClick={() => createSubscriptionInvoice(institution.id, institution.type, "MONTHLY")}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-[10px] font-semibold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                      title={institution.status !== "ACTIVE" ? "Activate the institution before invoicing a subscription" : undefined}
                    >
                      <FilePlus2 className="h-3.5 w-3.5" /> Monthly Invoice
                    </button>
                    <button
                      type="button"
                      disabled={institution.status !== "ACTIVE" || hasYearlyInvoice || platformSubscriptionPrices[institution.type].YEARLY <= 0}
                      onClick={() => createSubscriptionInvoice(institution.id, institution.type, "YEARLY")}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-[10px] font-semibold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                      title={institution.status !== "ACTIVE" ? "Activate the institution before invoicing a subscription" : undefined}
                    >
                      <FilePlus2 className="h-3.5 w-3.5" /> Yearly Invoice
                    </button>
                  </div>
                </div>
                {expanded && (
                  <div className="grid gap-4 border-t border-slate-800 bg-slate-900/60 p-4 md:grid-cols-2">
                    <div className="space-y-2 text-xs">
                      <h3 className="font-semibold text-white">Institution & authorized contacts</h3>
                      <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1.5 text-[11px]">
                        <dt className="text-slate-500">Legal name</dt><dd className="text-slate-200">{institution.name}</dd>
                        <dt className="text-slate-500">CAM ID</dt><dd className="font-mono text-indigo-300">{institution.id}</dd>
                        <dt className="text-slate-500">Established</dt><dd className="text-slate-200">{institution.establishedYear}</dd>
                        <dt className="text-slate-500">Address</dt><dd className="text-slate-200">{institution.fullAddress || `${institution.city}, ${institution.state}`}</dd>
                        <dt className="text-slate-500">Administrator</dt><dd className="text-slate-200">{institution.authorityName || "—"}{institution.authorityDesignation ? ` · ${institution.authorityDesignation}` : ""}</dd>
                        <dt className="text-slate-500">Email</dt><dd className="break-all text-slate-200">{institution.officialEmail || "—"}</dd>
                        <dt className="text-slate-500">Phone</dt><dd className="text-slate-200">{institution.officialPhone || "—"}</dd>
                        <dt className="text-slate-500">GSTIN</dt><dd className="text-slate-200">{institution.gstNumber || "Not provided"}</dd>
                        <dt className="text-slate-500">PAN</dt><dd className="text-slate-200">{institution.panNumber || "Not provided"}</dd>
                      </dl>
                    </div>
                    <div className="space-y-2 text-xs">
                      <h3 className="font-semibold text-white">KYC document checklist</h3>
                      {institution.kycDocumentNames?.length ? (
                        <ul className="space-y-1.5">
                          {institution.kycDocumentNames.map((documentName) => (
                            <li key={documentName} className="flex items-start gap-2 text-[11px] text-slate-300">
                              <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-300" /> {documentName}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-slate-500">No KYC document names were captured for this existing demo institution.</p>
                      )}
                      <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2 text-[10px] text-amber-200">
                        Demo review only: file names are shown; documents are not uploaded or retained.
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
          {filteredInstitutions.length === 0 && (
            <p className="rounded-lg border border-slate-800 p-4 text-center text-xs text-slate-400">
              No institutions match your search.
            </p>
          )}
        </div>
      </section>
      )}

      {activeSection === "users" && (
        <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <h2 className="text-sm font-bold text-white">Platform Users & Institution Contacts</h2>
            <p className="mt-1 text-xs text-slate-400">
              Platform owner account and administrator contacts submitted by schools and colleges.
            </p>
          </div>
          {currentUser && (
            <article className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">{currentUser.fullName}</h3>
                  <p className="mt-1 text-[11px] text-slate-400">{currentUser.camId} · {currentUser.email}</p>
                </div>
                <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-[10px] font-semibold text-indigo-300">Platform owner</span>
              </div>
            </article>
          )}
          <div className="space-y-2">
            {institutions.map((institution) => (
              <article key={institution.id} className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xs font-semibold text-white">{institution.authorityName || "Administrator contact not provided"}</h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {institution.authorityDesignation || "Institution administrator"} · {institution.displayName} · {institution.id}
                  </p>
                  <p className="mt-1 break-all text-[11px] text-slate-500">
                    {institution.officialEmail || "No email"}{institution.officialPhone ? ` · ${institution.officialPhone}` : ""}
                  </p>
                </div>
                <span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  institution.status === "ACTIVE"
                    ? "bg-emerald-500/10 text-emerald-300"
                    : "bg-amber-500/10 text-amber-300"
                }`}>
                  {institution.status === "ACTIVE" ? "Campus active" : "Access locked"}
                </span>
              </article>
            ))}
          </div>
          <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] text-amber-200">
            Institution contacts are demo profile data, not provisioned login accounts. User creation and role management require backend authentication.
          </p>
        </section>
      )}

      {activeSection === "transactions" && (
        <>
      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div>
          <h2 className="text-sm font-bold text-white">Registration Fee Invoices</h2>
          <p className="mt-1 text-xs text-slate-400">Registration fee invoices itemize the base fee and GST; payment activates the institution after KYC approval.</p>
        </div>
        {platformRegistrationInvoices.length === 0 ? (
          <p className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-400">
            No registration invoices yet. Configure a fee and GST rate above, then approve an institution&apos;s KYC.
          </p>
        ) : platformRegistrationInvoices.map((invoice) => {
          const institution = institutions.find((item) => item.id === invoice.institutionId);
          const status = invoiceStatus(invoice);
          return (
            <div key={invoice.id} className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1 text-xs">
                <div className="font-semibold text-white">
                  {institution?.displayName || invoice.institutionId}
                  <span className="ml-2 font-mono text-[10px] text-indigo-300">{invoice.id}</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Registration fee {formatCurrency(invoice.baseAmount)} + GST ({invoice.gstRate}%) {formatCurrency(invoice.gstAmount)}
                </div>
                <div className="text-[10px] text-slate-400">Issued {invoice.issuedAt} · Due {invoice.dueDate}{invoice.paidAt && ` · Paid ${invoice.paidAt}`}</div>
                {invoice.paymentReference && <div className="text-[10px] text-slate-500">Payment reference: {invoice.paymentReference}</div>}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="text-sm font-bold text-white">
                  {formatCurrency(invoice.amount)} <span className={`ml-1 text-[10px] ${statusClass(status)}`}>{status}</span>
                </div>
                {status !== "PAID" && (
                  <>
                    <input
                      aria-label={`Payment reference for ${invoice.id}`}
                      value={paymentReferences[invoice.id] || ""}
                      onChange={(event) => setPaymentReferences((previous) => ({ ...previous, [invoice.id]: event.target.value }))}
                      placeholder="Receipt / bank reference (optional)"
                      className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-[10px] text-white"
                    />
                    <button
                      type="button"
                      onClick={() => recordRegistrationPayment(invoice.id)}
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-emerald-500"
                    >
                      Record Payment
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div>
          <h2 className="text-sm font-bold text-white">Subscription Invoices</h2>
          <p className="mt-1 text-xs text-slate-400">Monthly/yearly invoices include the configured platform commission. Record offline payments and a receipt reference here.</p>
        </div>
        {platformSubscriptionInvoices.length === 0 ? (
          <p className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-400">
            No subscription invoices yet. Activate an institution, configure a plan, then generate an invoice.
          </p>
        ) : platformSubscriptionInvoices.map((invoice) => {
          const institution = institutions.find((item) => item.id === invoice.institutionId);
          const status = invoiceStatus(invoice);
          return (
            <div key={invoice.id} className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1 text-xs">
                <div className="font-semibold text-white">
                  {institution?.displayName || invoice.institutionId}
                  <span className="ml-2 font-mono text-[10px] text-indigo-300">{invoice.id}</span>
                </div>
                <div className="text-[10px] text-slate-400">{invoice.cadence} · {invoice.periodStart} to {invoice.periodEnd}</div>
                <div className="text-[10px] text-slate-400">
                  Plan {formatCurrency(invoice.baseAmount)} + commission ({invoice.commissionRate}%) {formatCurrency(invoice.commissionAmount)}
                </div>
                <div className="text-[10px] text-slate-400">Issued {invoice.issuedAt} · Due {invoice.dueDate}{invoice.paidAt && ` · Paid ${invoice.paidAt}`}</div>
                {invoice.paymentReference && <div className="text-[10px] text-slate-500">Payment reference: {invoice.paymentReference}</div>}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="text-sm font-bold text-white">
                  {formatCurrency(invoice.amount)} <span className={`ml-1 text-[10px] ${statusClass(status)}`}>{status}</span>
                </div>
                {status !== "PAID" && (
                  <>
                    <input
                      aria-label={`Payment reference for ${invoice.id}`}
                      value={paymentReferences[invoice.id] || ""}
                      onChange={(event) => setPaymentReferences((previous) => ({ ...previous, [invoice.id]: event.target.value }))}
                      placeholder="Receipt / bank reference (optional)"
                      className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-[10px] text-white"
                    />
                    <button
                      type="button"
                      onClick={() => recordSubscriptionPayment(invoice)}
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-semibold text-white hover:bg-emerald-500"
                    >
                      Record Payment
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </section>
        </>
      )}
        </div>
      </div>
    </div>
  );
}

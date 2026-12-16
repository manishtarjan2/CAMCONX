"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Building2,
  CreditCard,
  FilePlus2,
  Save,
  Search,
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

const invoiceStatus = (invoice: PlatformSubscriptionInvoice) => {
  if (invoice.status === "PAID") return "PAID";
  return invoice.dueDate < today() ? "OVERDUE" : "DUE";
};

export function PlatformAdminDashboardView() {
  const {
    institutions,
    platformSubscriptionPrices,
    platformSubscriptionInvoices,
    updatePlatformSubscriptionPrice,
    createPlatformSubscriptionInvoice,
    markPlatformSubscriptionInvoicePaid,
  } = usePlatform();
  const [priceDraft, setPriceDraft] = useState<
    Record<InstitutionType, Record<SubscriptionCadence, string>>
  >({
    SCHOOL: {
      MONTHLY: platformSubscriptionPrices.SCHOOL.MONTHLY
        ? String(platformSubscriptionPrices.SCHOOL.MONTHLY)
        : "",
      YEARLY: platformSubscriptionPrices.SCHOOL.YEARLY
        ? String(platformSubscriptionPrices.SCHOOL.YEARLY)
        : "",
    },
    COLLEGE: {
      MONTHLY: platformSubscriptionPrices.COLLEGE.MONTHLY
        ? String(platformSubscriptionPrices.COLLEGE.MONTHLY)
        : "",
      YEARLY: platformSubscriptionPrices.COLLEGE.YEARLY
        ? String(platformSubscriptionPrices.COLLEGE.YEARLY)
        : "",
    },
  });
  const [dueDate, setDueDate] = useState(initialDueDate);
  const [paymentReferences, setPaymentReferences] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  const filteredInstitutions = institutions.filter((institution) =>
    `${institution.displayName} ${institution.name} ${institution.id} ${institution.city}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );
  const overdueInvoices = platformSubscriptionInvoices.filter(
    (invoice) => invoiceStatus(invoice) === "OVERDUE"
  );
  const unpaidInvoices = platformSubscriptionInvoices.filter(
    (invoice) => invoice.status !== "PAID"
  );
  const paidInvoices = platformSubscriptionInvoices.filter(
    (invoice) => invoice.status === "PAID"
  );
  const unpaidTotal = unpaidInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const overdueTotal = overdueInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const collectedTotal = paidInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const schoolCount = institutions.filter((institution) => institution.type === "SCHOOL").length;
  const collegeCount = institutions.filter((institution) => institution.type === "COLLEGE").length;
  const summaryCards = [
    { label: "Registered institutions", value: institutions.length, Icon: Building2, color: "text-indigo-300" },
    { label: "Schools", value: schoolCount, Icon: Building2, color: "text-sky-300" },
    { label: "Colleges", value: collegeCount, Icon: Building2, color: "text-violet-300" },
    { label: "Paid invoices", value: paidInvoices.length, Icon: BadgeCheck, color: "text-emerald-300" },
    { label: "Outstanding", value: formatCurrency(unpaidTotal), Icon: CreditCard, color: "text-amber-300" },
    { label: "Overdue", value: formatCurrency(overdueTotal), Icon: AlertTriangle, color: "text-rose-300" },
  ];

  const savePrices = (institutionType: InstitutionType) => {
    const monthly = priceDraft[institutionType].MONTHLY.trim() === ""
      ? 0
      : Number(priceDraft[institutionType].MONTHLY);
    const yearly = priceDraft[institutionType].YEARLY.trim() === ""
      ? 0
      : Number(priceDraft[institutionType].YEARLY);
    if (
      !Number.isFinite(monthly) ||
      !Number.isFinite(yearly) ||
      monthly < 0 ||
      yearly < 0
    ) {
      setNotice({ message: "Enter valid non-negative INR prices.", tone: "error" });
      return;
    }

    const monthlySaved = updatePlatformSubscriptionPrice(institutionType, "MONTHLY", monthly);
    const yearlySaved = updatePlatformSubscriptionPrice(institutionType, "YEARLY", yearly);
    if (!monthlySaved || !yearlySaved) {
      setNotice({ message: "Prices could not be saved. Check the entered amounts.", tone: "error" });
      return;
    }
    setNotice({
      message: `${institutionType === "SCHOOL" ? "School" : "College"} subscription prices saved.`,
      tone: "success",
    });
  };

  const hasOverlappingInvoice = (
    institutionId: string,
    cadence: SubscriptionCadence
  ) => {
    const period = getPlatformBillingPeriod(cadence);
    return platformSubscriptionInvoices.some((invoice) =>
      invoice.institutionId === institutionId &&
      invoice.periodStart <= period.end &&
      invoice.periodEnd >= period.start
    );
  };

  const createInvoice = (
    institutionId: string,
    institutionType: InstitutionType,
    cadence: SubscriptionCadence
  ) => {
    if (platformSubscriptionPrices[institutionType][cadence] <= 0) {
      setNotice({
        message: `Set a ${cadence.toLowerCase()} ${institutionType.toLowerCase()} price before generating an invoice.`,
        tone: "error",
      });
      return;
    }

    if (hasOverlappingInvoice(institutionId, cadence)) {
      setNotice({
        message: "An invoice already exists for this institution and current billing period.",
        tone: "error",
      });
      return;
    }

    const invoice = createPlatformSubscriptionInvoice(institutionId, cadence, dueDate);
    setNotice(invoice
      ? { message: `${cadence === "MONTHLY" ? "Monthly" : "Yearly"} invoice created.`, tone: "success" }
      : { message: "Invoice could not be created. Check the price and due date.", tone: "error" });
  };

  const recordPayment = (invoice: PlatformSubscriptionInvoice) => {
    const success = markPlatformSubscriptionInvoicePaid(
      invoice.id,
      paymentReferences[invoice.id]
    );
    setNotice(success
      ? { message: `Payment recorded for ${invoice.id}.`, tone: "success" }
      : { message: `Payment for ${invoice.id} could not be recorded.`, tone: "error" });
  };

  const renderPriceEditor = (institutionType: InstitutionType) => {
    const label = institutionType === "SCHOOL" ? "School" : "College";
    return (
      <section key={institutionType} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">{label} subscription pricing</h2>
            <p className="mt-1 text-xs text-slate-400">Set fixed prices in INR for every {label.toLowerCase()}.</p>
          </div>
          <Building2 className="h-5 w-5 text-indigo-400" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["MONTHLY", "YEARLY"] as const).map((cadence) => (
            <label key={cadence} className="space-y-1.5 text-xs text-slate-300">
              <span>{cadence === "MONTHLY" ? "Monthly price" : "Yearly price"} (₹)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={priceDraft[institutionType][cadence]}
                onChange={(event) => setPriceDraft((previous) => ({
                  ...previous,
                  [institutionType]: {
                    ...previous[institutionType],
                    [cadence]: event.target.value,
                  },
                }))}
                placeholder="Not set"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white"
              />
              <span className="block text-[10px] text-slate-500">
                Current: {platformSubscriptionPrices[institutionType][cadence] > 0
                  ? formatCurrency(platformSubscriptionPrices[institutionType][cadence])
                  : "Not configured"}
              </span>
            </label>
          ))}
        </div>
        <button
          type="button"
          onClick={() => savePrices(institutionType)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <Save className="h-3.5 w-3.5" /> Save {label} Prices
        </button>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6">
        <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
          CAMCONX · Global Platform Administration
        </div>
        <h1 className="mt-2 text-2xl font-bold text-white">Platform Control Center</h1>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-300">
          View registered schools and colleges, configure recurring subscription prices,
          generate invoices, and record manually received payments.
        </p>
        <p className="mt-3 text-[10px] text-amber-300">
          Demo mode: changes are in memory, manual payment entry only records status, and platform access is not protected by backend authentication.
        </p>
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

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {summaryCards.map(({ label, value, Icon, color }) => (
          <div key={String(label)} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              {label}
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div className="mt-3 text-xl font-bold text-white">{value}</div>
          </div>
        ))}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:col-span-2 xl:col-span-3 2xl:col-span-6">
          <div className="flex items-center justify-between text-xs text-slate-400">
            Collected to date
            <BadgeCheck className="h-4 w-4 text-emerald-300" />
          </div>
          <div className="mt-2 text-xl font-bold text-emerald-300">{formatCurrency(collectedTotal)}</div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {renderPriceEditor("SCHOOL")}
        {renderPriceEditor("COLLEGE")}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-sm font-bold text-white">School & College Registrations</h2>
            <p className="mt-1 text-xs text-slate-400">
              Create a monthly or yearly subscription invoice for each institution.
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
            placeholder="Search school, college, city, or CAM institution ID..."
            className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white"
          />
        </label>
        <div className="space-y-2">
          {filteredInstitutions.map((institution) => {
            const hasMonthlyInvoice = hasOverlappingInvoice(institution.id, "MONTHLY");
            const hasYearlyInvoice = hasOverlappingInvoice(institution.id, "YEARLY");
            return (
              <div
                key={institution.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:flex-row lg:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">{institution.displayName}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      institution.type === "SCHOOL"
                        ? "bg-sky-500/10 text-sky-300"
                        : "bg-indigo-500/10 text-indigo-300"
                    }`}>
                      {institution.type}
                    </span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[9px] text-slate-300">
                      {institution.status}
                    </span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">
                    {institution.id} · {institution.city}, {institution.state}
                  </div>
                  <div className="mt-1 text-[10px] text-slate-500">
                    Monthly {formatCurrency(platformSubscriptionPrices[institution.type].MONTHLY)}
                    {" · "}
                    Yearly {formatCurrency(platformSubscriptionPrices[institution.type].YEARLY)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={hasMonthlyInvoice || platformSubscriptionPrices[institution.type].MONTHLY <= 0}
                    onClick={() => createInvoice(institution.id, institution.type, "MONTHLY")}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-[10px] font-semibold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" /> Create Monthly Invoice
                  </button>
                  <button
                    type="button"
                    disabled={hasYearlyInvoice || platformSubscriptionPrices[institution.type].YEARLY <= 0}
                    onClick={() => createInvoice(institution.id, institution.type, "YEARLY")}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-2 text-[10px] font-semibold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" /> Create Yearly Invoice
                  </button>
                </div>
              </div>
            );
          })}
          {filteredInstitutions.length === 0 && (
            <p className="rounded-lg border border-slate-800 p-4 text-center text-xs text-slate-400">
              No institutions match your search.
            </p>
          )}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div>
          <h2 className="text-sm font-bold text-white">Platform Subscription Invoices</h2>
          <p className="mt-1 text-xs text-slate-400">
            Record offline payments here; add a receipt or bank reference when available.
          </p>
        </div>
        {platformSubscriptionInvoices.length === 0 ? (
          <p className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-400">
            No platform invoices yet. Configure a price above, then create an invoice for an institution.
          </p>
        ) : (
          <div className="space-y-2">
            {platformSubscriptionInvoices.map((invoice) => {
              const institution = institutions.find((item) => item.id === invoice.institutionId);
              const status = invoiceStatus(invoice);
              return (
                <div
                  key={invoice.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="font-semibold text-white">
                      {institution?.displayName || invoice.institutionId}
                      <span className="ml-2 font-mono text-[10px] text-indigo-300">{invoice.id}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {invoice.cadence} · {invoice.periodStart} to {invoice.periodEnd}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Issued {invoice.issuedAt} · Due {invoice.dueDate}
                      {invoice.paidAt && ` · Paid ${invoice.paidAt}`}
                    </div>
                    {invoice.paymentReference && (
                      <div className="text-[10px] text-slate-500">
                        Payment reference: {invoice.paymentReference}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="text-sm font-bold text-white">
                      {formatCurrency(invoice.amount)}
                      <span className={`ml-2 text-[10px] ${
                        status === "PAID" ? "text-emerald-300" : status === "OVERDUE" ? "text-rose-300" : "text-amber-300"
                      }`}>
                        {status}
                      </span>
                    </div>
                    {status !== "PAID" && (
                      <>
                        <input
                          aria-label={`Payment reference for ${invoice.id}`}
                          value={paymentReferences[invoice.id] || ""}
                          onChange={(event) => setPaymentReferences((previous) => ({
                            ...previous,
                            [invoice.id]: event.target.value,
                          }))}
                          placeholder="Receipt / bank reference (optional)"
                          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-[10px] text-white"
                        />
                        <button
                          type="button"
                          onClick={() => recordPayment(invoice)}
                          className="rounded-lg bg-emerald-700 px-3 py-2 text-[10px] font-semibold text-white hover:bg-emerald-600"
                        >
                          Mark Payment Received
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

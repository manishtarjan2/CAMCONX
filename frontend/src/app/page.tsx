"use client";

import React, { useState } from "react";
import { PlatformProvider, usePlatform } from "@/context/platform-context";
import { CampconXLogo } from "@/components/campconx-logo";
import { PlatformLandingHubView } from "@/components/platform-landing-hub-view";
import { CampusDashboardOverview } from "@/components/campus-dashboard-overview";
import { AcademicPassportView } from "@/components/academic-passport-view";
import { WebsiteEngineView } from "@/components/website-engine-view";
import { AcademicManagementView } from "@/components/academic-management-view";
import { FeesAndPaymentsView } from "@/components/fees-and-payments-view";
import { CampusOperationsHubView } from "@/components/campus-operations-hub-view";
import { AdvancedCampusModulesView } from "@/components/advanced-campus-modules-view";
import { CampusSettingsCustomizerView } from "@/components/campus-settings-customizer-view";
import { FacultyPortalView } from "@/components/faculty-portal-view";
import { StudentPortalView } from "@/components/student-portal-view";
import { ParentPortalView } from "@/components/parent-portal-view";
import { LibrarianWorkstationView } from "@/components/librarian-workstation-view";
import { HostelWardenView } from "@/components/hostel-warden-view";
import { InstitutionRegistrationModal } from "@/components/institution-registration-modal";
import { CentralLoginModal } from "@/components/central-login-modal";
import { PlatformAdminDashboardView } from "@/components/platform-admin-dashboard-view";
import {
  GraduationCap,
  Globe,
  ShieldCheck,
  LayoutDashboard,
  CreditCard,
  Layers,
  BookOpen,
  Sliders,
  LogIn,
  LogOut,
  ChevronDown,
  Users,
  Sun,
  Moon,
  Home as HomeIcon,
  Bus,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

type AppTab =
  | "PLATFORM"
  | "DASHBOARD"
  | "ACADEMICS"
  | "PASSPORT"
  | "FEES"
  | "OPERATIONS"
  | "ADVANCED"
  | "SETTINGS"
  | "WEBSITE"
  | "PLATFORM_ADMIN";

type PolicyDocument = "terms" | "privacy";

const subscribeTheme = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("camconx-theme-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("camconx-theme-change", callback);
  };
};

const getClientTheme = (): "light" | "dark" =>
  window.localStorage.getItem("camconx-theme") === "dark" ? "dark" : "light";

const getServerTheme = (): "light" | "dark" => "light";

function MobileBottomNavItem({
  icon: Icon,
  label,
  onClick,
  active = false,
  accent = "indigo",
  ariaLabel,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  active?: boolean;
  accent?: "indigo" | "amber" | "emerald";
  ariaLabel?: string;
}) {
  const activeClasses =
    accent === "amber"
      ? "text-amber-600"
      : accent === "emerald"
        ? "text-emerald-600"
        : "text-indigo-600";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || label}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-1 text-[10px] font-medium leading-tight transition ${
        active ? activeClasses : "text-slate-500 hover:text-indigo-600"
      }`}
    >
      {active && <span className="absolute top-0 h-0.5 w-7 rounded-full bg-current" aria-hidden="true" />}
      <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
      <span className="max-w-[72px] truncate">{label}</span>
    </button>
  );
}

function MobileMoreNavItem({
  icon: Icon,
  label,
  active = false,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
        active ? "bg-indigo-500/10 text-indigo-600" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function MainPlatformApp() {
  const { currentInstitution, selectInstitution, currentUser, logoutUser } = usePlatform();
  const [selectedTab, setSelectedTab] = useState<AppTab>(() => (currentUser ? "DASHBOARD" : "PLATFORM"));
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyDocument | null>(null);
  const policyDialogRef = React.useRef<HTMLDialogElement>(null);
  const [loginPreFill, setLoginPreFill] = useState<string | undefined>(undefined);
  const [loginEntryMode, setLoginEntryMode] = useState<"STANDARD" | "PLATFORM_ADMIN">("STANDARD");
  const theme = React.useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  React.useEffect(() => {
    if (activePolicy && policyDialogRef.current && !policyDialogRef.current.open) {
      policyDialogRef.current.showModal();
    }
  }, [activePolicy]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("camconx-theme", nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.dispatchEvent(new Event("camconx-theme-change"));
  };

  const effectiveRole = currentUser?.role ?? "PUBLIC";
  const hasMobileBottomNav = !["PUBLIC", "TRANSPORT_MANAGER"].includes(effectiveRole);

  const roleTabs: Record<string, Array<AppTab>> = {
    PUBLIC: ["PLATFORM", "WEBSITE"],
    STUDENT: ["DASHBOARD", "PASSPORT", "FEES", "ADVANCED", "WEBSITE"],
    PARENT: ["DASHBOARD", "PASSPORT", "FEES", "WEBSITE"],
    FACULTY: ["DASHBOARD", "ADVANCED", "WEBSITE"],
    LIBRARIAN: ["DASHBOARD"],
    ACCOUNTANT: ["FEES"],
    TRANSPORT_MANAGER: ["DASHBOARD"],
    HOSTEL_WARDEN: ["DASHBOARD"],
    INSTITUTION_ADMIN: ["PLATFORM", "DASHBOARD", "ACADEMICS", "PASSPORT", "FEES", "OPERATIONS", "ADVANCED", "SETTINGS", "WEBSITE"],
    SUPER_ADMIN: ["PLATFORM_ADMIN", "PLATFORM", "DASHBOARD"],
  };

  const hasTabAccess = (tab: AppTab) => roleTabs[effectiveRole]?.includes(tab) ?? false;
  const activeTab: AppTab =
    effectiveRole === "PUBLIC" && selectedTab !== "PLATFORM" && selectedTab !== "WEBSITE"
      ? "PLATFORM"
      : hasTabAccess(selectedTab)
        ? selectedTab
        : effectiveRole === "INSTITUTION_ADMIN" || effectiveRole === "SUPER_ADMIN"
          ? "DASHBOARD"
          : roleTabs[effectiveRole]?.[0] || "DASHBOARD";
  const setActiveTab = (tab: AppTab) => setSelectedTab(tab);

  const handleLaunchCampusFromHub = (institutionId: string) => {
    selectInstitution(institutionId);
    setActiveTab("DASHBOARD");
  };

  const handleOpenLoginWithIdentifier = (identifier?: string) => {
    setLoginPreFill(identifier);
    setLoginEntryMode("STANDARD");
    setIsLoginOpen(true);
  };

  const handleOpenPlatformAdminLogin = () => {
    setLoginPreFill("CAM-PLAT-00000001");
    setLoginEntryMode("PLATFORM_ADMIN");
    setIsLoginOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 theme-app">
      {/* Top Universal Navbar: 2-Tier Smart Layout */}
      <header className="sticky top-0 z-40 bg-slate-900/95 border-b border-slate-800 shadow-xl">
        {/* Tier 1: Platform Brand & User Workspace Controls */}
        <div className="border-b border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 sm:gap-4">
            {/* Brand Logo */}
            <div
              onClick={() => setActiveTab(currentUser ? "DASHBOARD" : "PLATFORM")}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <CampconXLogo className="h-8 w-[5.5rem] shrink-0 rounded-md sm:h-12 sm:w-36 md:h-14 md:w-[10.5rem]" />
              <span className="hidden rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-400 sm:inline-flex">
                Demo
              </span>
            </div>

            {/* Right Action Bar: Profile & Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
                className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700 transition flex items-center justify-center shrink-0"
              >
                {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
              {currentUser && activeTab === "PLATFORM_ADMIN" ? null : currentUser ? (
                <details className="group relative">
                  <summary
                    aria-label="Open profile menu"
                    className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-2.5 py-1.5 transition hover:border-indigo-500/40 hover:bg-slate-900 [&::-webkit-details-marker]:hidden"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-500/40 bg-indigo-600/30 text-[10px] font-bold uppercase text-indigo-300">
                      {currentUser.role === "SUPER_ADMIN" ? "PA" : currentUser.role === "INSTITUTION_ADMIN" ? "AD" : currentUser.role === "FACULTY" ? "FA" : currentUser.role === "LIBRARIAN" ? "LB" : "ST"}
                    </span>
                    <span className="hidden min-w-0 flex-col text-right sm:flex">
                      <span className="max-w-[120px] truncate text-xs font-semibold leading-tight text-white">
                        {currentUser.fullName}
                      </span>
                      <span className="truncate font-mono text-[9px] text-indigo-400">
                        {currentUser.camId}
                      </span>
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-open:rotate-180" />
                  </summary>
                  <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-slate-700 bg-slate-900 p-3 text-left shadow-2xl">
                    <div className="border-b border-slate-800 px-2 pb-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">Profile</p>
                      <p className="mt-1 truncate text-sm font-semibold text-white">{currentUser.fullName}</p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">{currentUser.camId}</p>
                      <p className="mt-1 truncate text-[11px] text-slate-400">{currentUser.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        logoutUser();
                        setActiveTab("PLATFORM");
                      }}
                      className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </button>
                  </div>
                </details>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleOpenLoginWithIdentifier()}
                    className="px-1.5 sm:px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] sm:text-xs font-semibold flex items-center gap-1 border border-slate-700 transition"
                  >
                    <LogIn className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Log In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegisterOpen(true)}
                    aria-label="Register an institution"
                    className="px-1.5 sm:px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] sm:text-xs font-semibold flex items-center gap-1 border border-indigo-500/40 transition"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Register</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Tier 2: Dedicated Full-Width Module Navigation Line / Sub-Header */}
        {effectiveRole !== "PUBLIC" && (
        <div className="hidden lg:block bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-md">
          <div className="mobile-scroll-row w-full px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
            {/* Active Institution Badge (Context Indicator) */}
            {effectiveRole !== "SUPER_ADMIN" && <div className="hidden lg:flex items-center gap-2 pl-1 pr-3 py-1 bg-slate-900/80 rounded-lg border border-slate-800 text-xs text-slate-300 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] text-slate-400">Campus:</span>
              <span className="font-semibold text-white max-w-[140px] truncate">{currentInstitution.name}</span>
            </div>}

            {/* Navigation Pills */}
            <div className="flex items-center gap-1.5 shrink-0">
            {effectiveRole === "SUPER_ADMIN" ? (
              <>
                <button
                  onClick={() => setActiveTab("PLATFORM_ADMIN")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "PLATFORM_ADMIN"
                      ? "bg-amber-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Platform Admin
                </button>
                <button
                  onClick={() => setActiveTab("PLATFORM")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "PLATFORM"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" /> Institution Directory
                </button>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Campus Overview
                </button>
              </>
            ) : effectiveRole === "STUDENT" ? (
              <>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" /> My Student Desk
                </button>
                <button
                  onClick={() => setActiveTab("PASSPORT")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "PASSPORT"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Academic Passport
                </button>
                <button
                  onClick={() => setActiveTab("FEES")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "FEES"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> My Fees & Receipts
                </button>
                <button
                  onClick={() => setActiveTab("ADVANCED")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "ADVANCED"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" /> Library & Placements
                </button>
                <button
                  onClick={() => setActiveTab("WEBSITE")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "WEBSITE"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" /> Campus Portal
                </button>
              </>
            ) : effectiveRole === "FACULTY" ? (
              <>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Faculty Workspace
                </button>
                <button
                  onClick={() => setActiveTab("ADVANCED")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "ADVANCED"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" /> Library & Placements
                </button>
                <button
                  onClick={() => setActiveTab("WEBSITE")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "WEBSITE"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" /> Campus Website
                </button>
              </>
            ) : effectiveRole === "LIBRARIAN" ? (
              <>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-emerald-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-300" /> Library Console
                </button>
              </>
            ) : effectiveRole === "HOSTEL_WARDEN" ? (
              <>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <HomeIcon className="w-3.5 h-3.5" /> Hostel Console
                </button>
              </>
            ) : effectiveRole === "TRANSPORT_MANAGER" ? (
              <>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Bus className="w-3.5 h-3.5" /> Transport Console
                </button>
              </>
            ) : effectiveRole === "ACCOUNTANT" ? (
              <>
                <button
                  onClick={() => setActiveTab("FEES")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "FEES" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Fees Console
                </button>
              </>
            ) : effectiveRole === "PARENT" ? (
              <>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> Ward Dashboard
                </button>
                <button
                  onClick={() => setActiveTab("FEES")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "FEES"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Tuition & Fees
                </button>
                <button
                  onClick={() => setActiveTab("PASSPORT")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "PASSPORT"
                      ? "bg-indigo-600 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Academic Passport
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActiveTab("DASHBOARD")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "DASHBOARD"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Console</span>
                </button>
                <button
                  onClick={() => setActiveTab("ACADEMICS")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "ACADEMICS"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Academics</span>
                </button>
                <button
                  onClick={() => setActiveTab("PASSPORT")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "PASSPORT"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Passport</span>
                </button>
                <button
                  onClick={() => setActiveTab("FEES")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "FEES"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Fees</span>
                </button>
                <button
                  onClick={() => setActiveTab("OPERATIONS")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "OPERATIONS"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Logistics</span>
                </button>
                <button
                  onClick={() => setActiveTab("ADVANCED")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "ADVANCED"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Library</span>
                </button>
                <button
                  onClick={() => setActiveTab("SETTINGS")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "SETTINGS"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Customize</span>
                </button>
                <button
                  onClick={() => setActiveTab("WEBSITE")}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition shrink-0 ${
                    activeTab === "WEBSITE"
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Website</span>
                </button>
              </>
            )}
            </div>
          </div>
        </div>
        )}
      </header>

      {/* Mobile Bottom Navigation - Role Adaptive */}
      {hasMobileBottomNav && (
      <nav
        aria-label="Primary navigation"
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 flex items-center justify-around gap-0 overflow-hidden border-t border-slate-800 bg-slate-950/95 text-[10px] shadow-2xl backdrop-blur-md lg:hidden"
      >
        {effectiveRole === "SUPER_ADMIN" ? (
          <>
            <MobileBottomNavItem
              icon={ShieldCheck}
              label="Platform"
              ariaLabel="Platform Admin"
              active={activeTab === "PLATFORM_ADMIN"}
              accent="amber"
              onClick={() => setActiveTab("PLATFORM_ADMIN")}
            />
            <MobileBottomNavItem
              icon={Users}
              label="Institutions"
              active={activeTab === "PLATFORM"}
              onClick={() => setActiveTab("PLATFORM")}
            />
            <MobileBottomNavItem
              icon={LayoutDashboard}
              label="Campus"
              active={activeTab === "DASHBOARD"}
              onClick={() => setActiveTab("DASHBOARD")}
            />
          </>
        ) : effectiveRole === "STUDENT" ? (
          <>
            <MobileBottomNavItem
              icon={LayoutDashboard}
              label="My Desk"
              active={activeTab === "DASHBOARD"}
              onClick={() => setActiveTab("DASHBOARD")}
            />
            <MobileBottomNavItem
              icon={ShieldCheck}
              label="Passport"
              active={activeTab === "PASSPORT"}
              onClick={() => setActiveTab("PASSPORT")}
            />
            <MobileBottomNavItem
              icon={CreditCard}
              label="Fees"
              active={activeTab === "FEES"}
              onClick={() => setActiveTab("FEES")}
            />
            <MobileBottomNavItem
              icon={BookOpen}
              label="Library"
              ariaLabel="Library and placement"
              active={activeTab === "ADVANCED"}
              onClick={() => setActiveTab("ADVANCED")}
            />
            <MobileBottomNavItem
              icon={Globe}
              label="Website"
              active={activeTab === "WEBSITE"}
              onClick={() => setActiveTab("WEBSITE")}
            />
          </>
        ) : effectiveRole === "FACULTY" ? (
          <>
            <MobileBottomNavItem
              icon={LayoutDashboard}
              label="Workspace"
              active={activeTab === "DASHBOARD"}
              onClick={() => setActiveTab("DASHBOARD")}
            />
            <MobileBottomNavItem
              icon={GraduationCap}
              label="Grades"
              active={activeTab === "ACADEMICS"}
              onClick={() => setActiveTab("ACADEMICS")}
            />
            <MobileBottomNavItem
              icon={BookOpen}
              label="Library"
              active={activeTab === "ADVANCED"}
              onClick={() => setActiveTab("ADVANCED")}
            />
            <MobileBottomNavItem
              icon={Globe}
              label="Website"
              active={activeTab === "WEBSITE"}
              onClick={() => setActiveTab("WEBSITE")}
            />
          </>
        ) : effectiveRole === "LIBRARIAN" ? (
          <MobileBottomNavItem
            icon={BookOpen}
            label="Library"
            active={activeTab === "DASHBOARD"}
            accent="emerald"
            onClick={() => setActiveTab("DASHBOARD")}
          />
        ) : effectiveRole === "HOSTEL_WARDEN" ? (
          <MobileBottomNavItem
            icon={HomeIcon}
            label="Hostel"
            active={activeTab === "DASHBOARD"}
            onClick={() => setActiveTab("DASHBOARD")}
          />
        ) : effectiveRole === "ACCOUNTANT" ? (
          <MobileBottomNavItem
            icon={CreditCard}
            label="Fees"
            active={activeTab === "FEES"}
            onClick={() => setActiveTab("FEES")}
          />
        ) : effectiveRole === "PARENT" ? (
          <>
            <MobileBottomNavItem
              icon={Users}
              label="Ward Desk"
              active={activeTab === "DASHBOARD"}
              onClick={() => setActiveTab("DASHBOARD")}
            />
            <MobileBottomNavItem
              icon={CreditCard}
              label="Fees"
              active={activeTab === "FEES"}
              onClick={() => setActiveTab("FEES")}
            />
            <MobileBottomNavItem
              icon={ShieldCheck}
              label="Passport"
              active={activeTab === "PASSPORT"}
              onClick={() => setActiveTab("PASSPORT")}
            />
          </>
        ) : (
          <>
            <MobileBottomNavItem
              icon={LayoutDashboard}
              label="Console"
              active={activeTab === "DASHBOARD"}
              onClick={() => setActiveTab("DASHBOARD")}
            />
            <MobileBottomNavItem
              icon={GraduationCap}
              label="Academics"
              active={activeTab === "ACADEMICS"}
              onClick={() => setActiveTab("ACADEMICS")}
            />
            <MobileBottomNavItem
              icon={CreditCard}
              label="Fees"
              active={activeTab === "FEES"}
              onClick={() => setActiveTab("FEES")}
            />
            <MobileBottomNavItem
              icon={MoreHorizontal}
              label="More"
              active={
                isMobileMoreOpen ||
                ["PASSPORT", "OPERATIONS", "ADVANCED", "SETTINGS", "WEBSITE"].includes(activeTab)
              }
              onClick={() => setIsMobileMoreOpen((open) => !open)}
            />
          </>
        )}
      </nav>
      )}

      {hasMobileBottomNav && isMobileMoreOpen && (
        <div
          className="mobile-more-backdrop lg:hidden"
          onClick={() => setIsMobileMoreOpen(false)}
        >
          <div
            className="mobile-more-panel rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl"
            role="menu"
            aria-label="More navigation"
            onClick={(event) => event.stopPropagation()}
          >
            <MobileMoreNavItem
              icon={ShieldCheck}
              label="Academic Passport"
              active={activeTab === "PASSPORT"}
              onClick={() => {
                setActiveTab("PASSPORT");
                setIsMobileMoreOpen(false);
              }}
            />
            <MobileMoreNavItem
              icon={Layers}
              label="Logistics"
              active={activeTab === "OPERATIONS"}
              onClick={() => {
                setActiveTab("OPERATIONS");
                setIsMobileMoreOpen(false);
              }}
            />
            <MobileMoreNavItem
              icon={BookOpen}
              label="Library & placements"
              active={activeTab === "ADVANCED"}
              onClick={() => {
                setActiveTab("ADVANCED");
                setIsMobileMoreOpen(false);
              }}
            />
            <MobileMoreNavItem
              icon={Sliders}
              label="Customize"
              active={activeTab === "SETTINGS"}
              onClick={() => {
                setActiveTab("SETTINGS");
                setIsMobileMoreOpen(false);
              }}
            />
            <MobileMoreNavItem
              icon={Globe}
              label="Website"
              active={activeTab === "WEBSITE"}
              onClick={() => {
                setActiveTab("WEBSITE");
                setIsMobileMoreOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Main View Container */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 ${
        hasMobileBottomNav ? "mobile-app-main" : "pb-5 sm:pb-8"
      }`}>
        {activeTab === "PLATFORM" && hasTabAccess("PLATFORM") && (
          <PlatformLandingHubView
            theme={theme}
            onOpenRegister={!currentUser ? () => setIsRegisterOpen(true) : undefined}
            onOpenLogin={!currentUser ? () => handleOpenLoginWithIdentifier() : undefined}
            onLaunchCampus={
              effectiveRole === "INSTITUTION_ADMIN" || effectiveRole === "SUPER_ADMIN"
                ? handleLaunchCampusFromHub
                : undefined
            }
          />
        )}
        {activeTab === "PLATFORM_ADMIN" && hasTabAccess("PLATFORM_ADMIN") && (
          <PlatformAdminDashboardView
            onLogout={() => {
              logoutUser();
              setActiveTab("PLATFORM");
            }}
          />
        )}
        {activeTab === "DASHBOARD" && hasTabAccess("DASHBOARD") && (
          <>
            {effectiveRole === "FACULTY" ? (
              <FacultyPortalView />
            ) : effectiveRole === "STUDENT" ? (
              <StudentPortalView onNavigateTab={(tab) => setActiveTab(tab)} />
            ) : effectiveRole === "PARENT" ? (
              <ParentPortalView onNavigateTab={(tab) => setActiveTab(tab)} />
            ) : effectiveRole === "LIBRARIAN" ? (
              <LibrarianWorkstationView />
            ) : effectiveRole === "HOSTEL_WARDEN" ? (
              <HostelWardenView />
            ) : effectiveRole === "TRANSPORT_MANAGER" ? (
              <CampusOperationsHubView />
            ) : (
              <CampusDashboardOverview
                onOpenRegister={!currentUser ? () => setIsRegisterOpen(true) : undefined}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}
          </>
        )}
        {activeTab === "ACADEMICS" && hasTabAccess("ACADEMICS") && (
          <AcademicManagementView
            onNavigateToPassport={() => {
              setActiveTab("PASSPORT");
            }}
          />
        )}
        {activeTab === "PASSPORT" && hasTabAccess("PASSPORT") && <AcademicPassportView />}
        {activeTab === "FEES" && hasTabAccess("FEES") && <FeesAndPaymentsView />}
        {activeTab === "OPERATIONS" && hasTabAccess("OPERATIONS") && <CampusOperationsHubView />}
        {activeTab === "ADVANCED" && hasTabAccess("ADVANCED") && <AdvancedCampusModulesView />}
        {activeTab === "SETTINGS" && hasTabAccess("SETTINGS") && (
          <CampusSettingsCustomizerView key={currentInstitution.id} />
        )}
        {activeTab === "WEBSITE" && hasTabAccess("WEBSITE") && (
          <WebsiteEngineView key={currentInstitution.id} />
        )}
      </main>

      {/* Registration Modal */}
      <InstitutionRegistrationModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />

      {/* Central Login Modal */}
      <CentralLoginModal
        key={`${loginEntryMode}:${loginPreFill || ""}`}
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        theme={theme}
        initialIdentifier={loginPreFill}
        initialRole={loginEntryMode === "PLATFORM_ADMIN" ? "SUPER_ADMIN" : undefined}
        initialView={loginEntryMode === "PLATFORM_ADMIN" ? "PLATFORM_ADMIN" : undefined}
        onLoginSuccess={(role) => setActiveTab(role === "SUPER_ADMIN" ? "PLATFORM_ADMIN" : "DASHBOARD")}
      />

      {/* Footer */}
      <footer className={`bg-slate-900/60 border-t border-slate-800/80 pt-6 pb-6 text-center text-xs text-slate-500 ${
        hasMobileBottomNav ? "mobile-app-footer" : ""
      }`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 min-[480px]:flex-row">
            <div className="flex flex-col items-center gap-2 min-[480px]:flex-row min-[480px]:gap-3">
              <CampconXLogo
                className={`h-7 w-[5.25rem] shrink-0 object-contain grayscale contrast-[1000%] ${
                  theme === "light" ? "" : "invert mix-blend-screen"
                }`}
              />
              <p className="max-w-56 text-center leading-5 min-[480px]:text-left">
                &copy; 2026 CampconX Education Tech. All rights reserved.
              </p>
            </div>
            <section className="text-center min-[480px]:text-right">
              <h2 className="font-bold text-slate-200">Policies</h2>
              <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 min-[480px]:justify-end">
                <button
                  type="button"
                  onClick={() => setActivePolicy("terms")}
                  className="font-medium text-indigo-300 transition hover:underline"
                >
                  Terms &amp; Conditions
                </button>
                <button
                  type="button"
                  onClick={() => setActivePolicy("privacy")}
                  className="font-medium text-indigo-300 transition hover:underline"
                >
                  Privacy Policy
                </button>
              </div>
              <p className="mt-1 leading-5 text-slate-500">
                Read the demo-use notes. These are not final production policies.
              </p>
            </section>
          </div>
          <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-3 min-[480px]:flex-row">
            <span className="text-slate-400">Demo preview</span>
            <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
              {effectiveRole === "PUBLIC" && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href="#institution-directory"
                    className="transition hover:text-indigo-300"
                  >
                    Browse institutions
                  </a>
                </>
              )}
              {effectiveRole === "PUBLIC" && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={handleOpenPlatformAdminLogin}
                    className={`inline-flex items-center gap-1.5 transition ${
                      theme === "light"
                        ? "text-amber-700 hover:text-amber-800"
                        : "text-amber-300 hover:text-amber-200"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Platform Admin Login
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </footer>
      {activePolicy && (
        <dialog
          ref={policyDialogRef}
          aria-labelledby="policy-dialog-title"
          aria-modal="true"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              policyDialogRef.current?.close();
            }
          }}
          onCancel={(event) => {
            event.preventDefault();
            policyDialogRef.current?.close();
          }}
          onClose={() => setActivePolicy(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              policyDialogRef.current?.close();
            }
          }}
          className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl backdrop:bg-black/70"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-700 px-5 py-4">
            <div>
              <h2 id="policy-dialog-title" className="text-lg font-bold">
                {activePolicy === "terms" ? "Terms & Conditions" : "Privacy Policy"}
              </h2>
              <p className="mt-1 text-xs text-slate-400">CAMCONX demo preview</p>
            </div>
            <button
              type="button"
              onClick={() => policyDialogRef.current?.close()}
              aria-label="Close policy details"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
          {activePolicy === "terms" ? (
            <div className="space-y-4 px-5 py-4 text-sm leading-6 text-slate-300">
              <section>
                <h3 className="font-semibold text-slate-100">Demo use</h3>
                <p>
                  CAMCONX is presented here as a school and college management platform. This
                  preview is for evaluation and is not for maintaining official institutional
                  records or making operational decisions.
                </p>
              </section>
              <section>
                <h3 className="font-semibold text-slate-100">Sample information</h3>
                <p>
                  Use sample information only. Registration and billing shown in this preview are
                  demonstrations; changes may reset, and production authentication and payment
                  processing are not connected.
                </p>
              </section>
              <section>
                <h3 className="font-semibold text-slate-100">Before production use</h3>
                <p>
                  Final service terms must be reviewed and agreed before using CAMCONX for live
                  school or college operations.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4 px-5 py-4 text-sm leading-6 text-slate-300">
              <section>
                <h3 className="font-semibold text-slate-100">This preview</h3>
                <p>
                  The directory and portal previews may show sample institution, student, and
                  faculty records. Do not enter real or sensitive information about students,
                  families, or staff.
                </p>
              </section>
              <section>
                <h3 className="font-semibold text-slate-100">Demo workflows</h3>
                <p>
                  Registration and billing actions are demonstrations and may reset. Production
                  authentication and payment processing are not connected.
                </p>
              </section>
              <section>
                <h3 className="font-semibold text-slate-100">Before sharing live data</h3>
                <p>
                  This preview does not define production data handling, storage, retention, or
                  deletion practices. An approved privacy policy must be provided before live
                  institutional data is used.
                </p>
              </section>
            </div>
          )}
          <p className="border-t border-slate-700 px-5 py-3 text-xs leading-5 text-slate-400">
            These notes describe the demo only; they are not final legal terms or a production
            privacy policy.
          </p>
        </dialog>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <PlatformProvider>
      <MainPlatformApp />
    </PlatformProvider>
  );
}

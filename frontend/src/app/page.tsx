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

function MainPlatformApp() {
  const { currentInstitution, selectInstitution, currentUser, logoutUser } = usePlatform();
  const [selectedTab, setSelectedTab] = useState<AppTab>(() => (currentUser ? "DASHBOARD" : "PLATFORM"));
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginPreFill, setLoginPreFill] = useState<string | undefined>(undefined);
  const [loginEntryMode, setLoginEntryMode] = useState<"STANDARD" | "PLATFORM_ADMIN">("STANDARD");
  const theme = React.useSyncExternalStore(subscribeTheme, getClientTheme, getServerTheme);

  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("camconx-theme", nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.dispatchEvent(new Event("camconx-theme-change"));
  };

  const effectiveRole = currentUser?.role ?? "PUBLIC";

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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <div
              onClick={() => setActiveTab(currentUser ? "DASHBOARD" : "PLATFORM")}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <CampconXLogo className="h-10 w-[7.5rem] shrink-0 rounded-md sm:h-12 sm:w-36 md:h-14 md:w-[10.5rem]" />
              <span className="hidden rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-400 sm:inline-flex">
                Demo
              </span>
            </div>

            {/* Right Action Bar: Profile & Controls */}
            <div className="flex items-center gap-2.5 shrink-0">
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
                <button
                  onClick={() => handleOpenLoginWithIdentifier()}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
                >
                  <LogIn className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Log In</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tier 2: Dedicated Full-Width Module Navigation Line / Sub-Header */}
        {effectiveRole !== "PUBLIC" && (
        <div className="bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-md">
          <div className="w-full px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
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

      {/* Mobile/Tablet Nav - Role Adaptive (Hidden on Desktop Lg+) */}
      {effectiveRole !== "PUBLIC" && !(effectiveRole === "SUPER_ADMIN" && activeTab === "PLATFORM_ADMIN") && (
      <div className="flex lg:hidden items-center justify-around bg-slate-900 border-b border-slate-800 p-2 text-xs overflow-x-auto gap-1">
        {effectiveRole === "SUPER_ADMIN" ? (
          <>
            <button
              onClick={() => setActiveTab("PLATFORM_ADMIN")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "PLATFORM_ADMIN" ? "bg-amber-600 text-white" : "text-slate-400"
              }`}
            >
              Platform Admin
            </button>
            <button
              onClick={() => setActiveTab("PLATFORM")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "PLATFORM" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Institutions
            </button>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Campus
            </button>
          </>
        ) : effectiveRole === "STUDENT" ? (
          <>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              My Desk
            </button>
            <button
              onClick={() => setActiveTab("PASSPORT")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "PASSPORT" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Passport
            </button>
            <button
              onClick={() => setActiveTab("FEES")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "FEES" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Fees
            </button>
            <button
              onClick={() => setActiveTab("ADVANCED")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "ADVANCED" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Library & Placement
            </button>
            <button
              onClick={() => setActiveTab("WEBSITE")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "WEBSITE" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Website
            </button>
          </>
        ) : effectiveRole === "FACULTY" ? (
          <>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Workspace
            </button>
            <button
              onClick={() => setActiveTab("ACADEMICS")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "ACADEMICS" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Gradebook
            </button>
            <button
              onClick={() => setActiveTab("ADVANCED")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "ADVANCED" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Library & Placement
            </button>
            <button
              onClick={() => setActiveTab("WEBSITE")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "WEBSITE" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Website
            </button>
          </>
        ) : effectiveRole === "LIBRARIAN" ? (
          <>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-emerald-600 text-white" : "text-slate-400"
              }`}
            >
              Library Console
            </button>
          </>
        ) : effectiveRole === "HOSTEL_WARDEN" ? (
          <>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Hostel Console
            </button>
          </>
        ) : effectiveRole === "TRANSPORT_MANAGER" ? (
          <>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Transport Console
            </button>
          </>
        ) : effectiveRole === "ACCOUNTANT" ? (
          <>
            <button
              onClick={() => setActiveTab("FEES")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "FEES" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Fees Console
            </button>
          </>
        ) : effectiveRole === "PARENT" ? (
          <>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Ward Desk
            </button>
            <button
              onClick={() => setActiveTab("FEES")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "FEES" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Tuition Fees
            </button>
            <button
              onClick={() => setActiveTab("PASSPORT")}
              className={`px-3 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "PASSPORT" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Passport
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setActiveTab("DASHBOARD")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "DASHBOARD" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Console
            </button>
            <button
              onClick={() => setActiveTab("ACADEMICS")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "ACADEMICS" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Academics
            </button>
            <button
              onClick={() => setActiveTab("PASSPORT")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "PASSPORT" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Passport
            </button>
            <button
              onClick={() => setActiveTab("FEES")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "FEES" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Fees
            </button>
            <button
              onClick={() => setActiveTab("OPERATIONS")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "OPERATIONS" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Logistics
            </button>
            <button
              onClick={() => setActiveTab("SETTINGS")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "SETTINGS" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Customize
            </button>
            <button
              onClick={() => setActiveTab("WEBSITE")}
              className={`px-2.5 py-1.5 rounded-lg font-medium shrink-0 ${
                activeTab === "WEBSITE" ? "bg-indigo-600 text-white" : "text-slate-400"
              }`}
            >
              Website
            </button>
          </>
        )}
      </div>
      )}

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
      <footer className="bg-slate-900/60 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong>CampconX Education Tech</strong> — One Console. Every Campus. &copy; 2026. All rights reserved.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
            <span>Campus Operations</span>
            <span>•</span>
            <span>School &amp; College Workspaces</span>
            <span>•</span>
            <span>Demo Preview</span>
            {effectiveRole === "PUBLIC" && (
              <button
                type="button"
                onClick={handleOpenPlatformAdminLogin}
                className={`inline-flex items-center gap-1.5 border-l border-slate-700 pl-4 transition ${
                  theme === "light"
                    ? "text-amber-700 hover:text-amber-800"
                    : "text-amber-300 hover:text-amber-200"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Platform Admin Login
              </button>
            )}
          </div>
        </div>
      </footer>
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

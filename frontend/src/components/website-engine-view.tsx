"use client";

import React, { useState } from "react";
import { usePlatform } from "@/context/platform-context";
import {
  Globe,
  Palette,
  CheckCircle2,
  ExternalLink,
  Laptop,
  Smartphone,
  Sparkles,
  ArrowRight,
  School,
  Building2,
  Calendar,
} from "lucide-react";
import confetti from "canvas-confetti";

export function WebsiteEngineView() {
  const { currentInstitution, updateWebsiteContent } = usePlatform();
  const [heroTitle, setHeroTitle] = useState(currentInstitution.website.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(currentInstitution.website.heroSubtitle);
  const [isPublished, setIsPublished] = useState(currentInstitution.website.isPublished);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [isSavedAlert, setIsSavedAlert] = useState(false);

  const handleSaveAndPublish = () => {
    updateWebsiteContent(heroTitle, heroSubtitle, true);
    setIsPublished(true);
    setIsSavedAlert(true);
    setTimeout(() => setIsSavedAlert(false), 3000);

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch {}
  };

  const handleSaveDraft = () => {
    updateWebsiteContent(heroTitle, heroSubtitle, false);
    setIsPublished(false);
    setIsSavedAlert(true);
    setTimeout(() => setIsSavedAlert(false), 3000);
  };

  const isCollege = currentInstitution.type === "COLLEGE";

  return (
    <div className="space-y-6">
      {/* Engine Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-mono font-medium">
              DYNAMIC WEBSITE ENGINE
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                isPublished
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
              }`}
            >
              {isPublished ? "● LIVE ONLINE" : "○ DRAFT MODE"}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Institutional Public Website Builder
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Custom-branded responsive portal automatically wired to your campus academics,
            admissions, and student directories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setPreviewDevice("desktop")}
              className={`p-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                previewDevice === "desktop"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Laptop className="w-4 h-4" /> Desktop
            </button>
            <button
              onClick={() => setPreviewDevice("mobile")}
              className={`p-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition ${
                previewDevice === "mobile"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Smartphone className="w-4 h-4" /> Mobile
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:text-white text-slate-300 font-medium text-xs transition"
          >
            Save Draft
          </button>

          <button
            onClick={handleSaveAndPublish}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-2 transition shadow-lg shadow-indigo-600/30"
          >
            <Sparkles className="w-4 h-4" /> Publish Live Website
          </button>
        </div>
      </div>

      {isSavedAlert && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Public website updated successfully and deployed to <strong>{currentInstitution.subdomain}</strong>!
        </div>
      )}

      {/* Editor & Preview Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor Controls (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Palette className="w-4 h-4 text-sky-400" /> Hero & Visual Branding
            </h3>

            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1">
                Headline / Hero Banner Title
              </label>
              <textarea
                rows={3}
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1">
                Sub-headline / Mission Statement
              </label>
              <textarea
                rows={3}
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div className="pt-2 border-t border-slate-800 text-xs space-y-2">
              <div className="flex justify-between items-center text-slate-400">
                <span>Custom Domain:</span>
                <span className="font-mono text-indigo-400 font-semibold">
                  {currentInstitution.subdomain}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Theme Preset:</span>
                <span className="text-slate-200">
                  {isCollege ? "Tech Modern (College)" : "Clean Academy (School)"}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
              <Globe className="w-4 h-4 text-emerald-400" /> Dynamic Campus Pages
            </h3>
            <div className="text-xs space-y-2">
              {[
                { name: "Home & Welcome", active: true },
                { name: "Academics & Curriculum", active: true },
                { name: "Online Admissions 2026-27", active: true },
                { name: "Faculty Directory", active: true },
                { name: isCollege ? "Placement Cell & Stats" : "Campus Facilities", active: true },
                { name: "Notice Board & Circulars", active: true },
                { name: "Contact & Campus Map", active: true },
              ].map((page, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800/80"
                >
                  <span className="text-slate-300 font-medium">{page.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                    Published
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Interactive Preview Screen (8 cols) */}
        <div className="lg:col-span-8 flex justify-center">
          <div
            className={`w-full transition-all duration-300 bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl ${
              previewDevice === "mobile" ? "max-w-sm" : "max-w-full"
            }`}
          >
            {/* Browser chrome header */}
            <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <div className="font-mono text-[11px] bg-slate-950 px-4 py-1 rounded-md border border-slate-800 text-slate-300 truncate max-w-[280px]">
                https://{currentInstitution.subdomain}
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400" />
            </div>

            {/* Embedded Live Website Render */}
            <div className="p-6 md:p-8 space-y-8 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100 max-h-[650px] overflow-y-auto">
              {/* Institution Navbar */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl font-black text-white ${
                      isCollege ? "bg-indigo-600" : "bg-sky-600"
                    }`}
                  >
                    {isCollege ? <Building2 className="w-5 h-5" /> : <School className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm md:text-base text-white tracking-tight">
                      {currentInstitution.name}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {currentInstitution.boardOrAffiliation}
                    </div>
                  </div>
                </div>

                <div className="hidden sm:flex items-center gap-3 text-xs font-semibold">
                  <span className="text-indigo-400 hover:text-indigo-300 cursor-pointer">Academics</span>
                  <span className="text-slate-300 hover:text-white cursor-pointer">Admissions</span>
                  <span className="text-slate-300 hover:text-white cursor-pointer">Faculty</span>
                  <button className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold shadow">
                    Apply Now
                  </button>
                </div>
              </div>

              {/* Hero Banner Section */}
              <div className="text-center py-8 space-y-4 relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium">
                  <Sparkles className="w-3.5 h-3.5" /> Admissions Open for 2026-2027 Academic Session
                </div>

                <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight leading-tight max-w-2xl mx-auto">
                  {heroTitle}
                </h2>

                <p className="text-xs md:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                  {heroSubtitle}
                </p>

                <div className="flex items-center justify-center gap-3 pt-2">
                  <button className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30">
                    Apply for Admission <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700">
                    Download Prospectus
                  </button>
                </div>
              </div>

              {/* Dynamic Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                  <div className="text-xl font-bold text-white">{currentInstitution.stats.students}+</div>
                  <div className="text-[11px] text-slate-400">Enrolled Scholars</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                  <div className="text-xl font-bold text-indigo-400">{currentInstitution.stats.faculty}+</div>
                  <div className="text-[11px] text-slate-400">Distinguished Faculty</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                  <div className="text-xl font-bold text-emerald-400">100%</div>
                  <div className="text-[11px] text-slate-400">{isCollege ? "Placement Record" : "Board Pass Rate"}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
                  <div className="text-xl font-bold text-amber-400">Est. {currentInstitution.establishedYear}</div>
                  <div className="text-[11px] text-slate-400">Years of Legacy</div>
                </div>
              </div>

              {/* Latest Announcements Banner */}
              <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Official Campus Announcements
                  </span>
                  <span className="text-[10px] text-indigo-400 font-medium">View All</span>
                </div>
                <div className="space-y-1.5">
                  {currentInstitution.website.announcements.map((item, idx) => (
                    <div
                      key={idx}
                      className="text-xs text-slate-300 flex items-center gap-2 p-2 rounded-lg bg-slate-950/70 border border-slate-800/70"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

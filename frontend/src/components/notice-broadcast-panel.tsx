"use client";

import React, { useMemo, useState } from "react";
import { usePlatform } from "@/context/platform-context";
import { Bell, CheckCircle2, Megaphone, Send, Trash2 } from "lucide-react";
import type { CampusNotice } from "@/types/campus";

export function NoticeBroadcastPanel({
  compact = false,
  defaultAudience = "ALL",
}: {
  compact?: boolean;
  defaultAudience?: CampusNotice["audience"];
}) {
  const {
    currentInstitution,
    classes,
    campusNotices,
    circulateCampusNotice,
    deleteCampusNotice,
  } = usePlatform();

  const campusClasses = useMemo(
    () => classes.filter((c) => c.institutionId === currentInstitution.id),
    [classes, currentInstitution.id]
  );

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<CampusNotice["category"]>("CIRCULAR");
  const [audience, setAudience] = useState<CampusNotice["audience"]>(defaultAudience);
  const [targetClass, setTargetClass] = useState(campusClasses[0]?.name || "");
  const [publishToWebsite, setPublishToWebsite] = useState(true);
  const [sentBanner, setSentBanner] = useState<string | null>(null);

  const institutionNotices = campusNotices.filter(
    (item) => item.institutionId === currentInstitution.id
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const created = circulateCampusNotice({
      title,
      message,
      category,
      audience,
      targetClassOrCourse:
        audience === "CLASS" ? targetClass || campusClasses[0]?.name : undefined,
      publishToWebsite,
    });

    setTitle("");
    setMessage("");
    setSentBanner(
      `Circulated "${created.title}" to ${
        created.audience === "CLASS" ? created.targetClassOrCourse : created.audience
      }.`
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="font-bold text-white text-sm flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-amber-400" />
            Notice & Message Circulation Center
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Send official circulars, exam notices, and messages to Students, Parents, Faculty, or a specific Class.
          </p>
        </div>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">
          {institutionNotices.length} Active
        </span>
      </div>

      {sentBanner && (
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            {sentBanner}
          </span>
          <button
            type="button"
            onClick={() => setSentBanner(null)}
            className="text-[11px] underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div className={compact ? "space-y-2.5" : "grid grid-cols-1 sm:grid-cols-2 gap-3"}>
          <div>
            <label className="text-slate-400 block mb-1 font-medium">Notice / Message Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. PTM Schedule / Holiday Circular"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-slate-400 block mb-1 font-medium">Type</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CampusNotice["category"])}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
              >
                <option value="CIRCULAR">Official Circular</option>
                <option value="MESSAGE">Campus Message</option>
                <option value="EXAM_NOTICE">Exam Notice</option>
                <option value="URGENT">Urgent Alert</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-medium">Circulate To</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as CampusNotice["audience"])}
                className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
              >
                <option value="ALL">All Campus</option>
                <option value="STUDENTS">Students Only</option>
                <option value="PARENTS">Parents Only</option>
                <option value="FACULTY">Faculty Only</option>
                <option value="CLASS">Specific Class</option>
              </select>
            </div>
          </div>
        </div>

        {audience === "CLASS" && campusClasses.length > 0 && (
          <div>
            <label className="text-slate-400 block mb-1 font-medium">Target Class / Batch</label>
            <select
              value={targetClass || campusClasses[0]?.name}
              onChange={(e) => setTargetClass(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
            >
              {campusClasses.map((cls) => (
                <option key={cls.id} value={cls.name}>
                  {cls.name} ({cls.code})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-slate-400 block mb-1 font-medium">Message / Circular Content *</label>
          <textarea
            rows={compact ? 2 : 3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write the official notice, circular instructions, or message..."
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white placeholder-slate-500 resize-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={publishToWebsite}
              onChange={(e) => setPublishToWebsite(e.target.checked)}
              className="rounded border-slate-700"
            />
            Also show on Public Website & Campus Announcements
          </label>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-1.5 transition shadow"
          >
            <Send className="w-3.5 h-3.5" /> Circulate Now
          </button>
        </div>
      </form>

      {/* Circulated Notices Feed */}
      <div className="space-y-2 pt-3 border-t border-slate-800">
        <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5 text-amber-400" />
          Circulated Notices & Messages ({institutionNotices.length})
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {institutionNotices.length === 0 ? (
            <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
              No notices circulated yet for this campus.
            </div>
          ) : (
            institutionNotices.map((notice) => (
              <div
                key={notice.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-white">{notice.title}</div>
                  <button
                    type="button"
                    onClick={() => deleteCampusNotice(notice.id)}
                    className="text-slate-500 hover:text-rose-400 shrink-0"
                    title="Remove Notice"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-300 leading-relaxed">{notice.message}</p>
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 pt-1">
                  <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-semibold">
                    {notice.category}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold">
                    To: {notice.audience === "CLASS" ? notice.targetClassOrCourse : notice.audience}
                  </span>
                  <span>By {notice.sentBy}</span>
                  <span>•</span>
                  <span>{notice.createdAt}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

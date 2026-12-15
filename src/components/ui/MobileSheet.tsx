"use client";

import { useEffect, useState } from "react";
import { aboutPages, profile, projects, skills } from "@/lib/content";
import { sfx } from "@/lib/sfx";
import { useExperienceStore } from "@/store/useExperienceStore";

export default function MobileSheet() {
  const focus = useExperienceStore((state) => state.cameraFocus);
  const activeProject = useExperienceStore((state) => state.activeProject) ?? projects[0].id;
  const setActiveProject = useExperienceStore((state) => state.setActiveProject);
  const resetCamera = useExperienceStore((state) => state.resetCamera);
  const dimension = useExperienceStore((state) => state.dimension);
  const [page, setPage] = useState(0);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setPage(0);
  }, [focus]);

  if (focus === "overview") return null;

  const project = projects.find((item) => item.id === activeProject) ?? projects[0];
  const pageData = aboutPages[Math.min(page, aboutPages.length - 1)];

  const title =
    focus === "monitor"
      ? "WORK / SELECTED PRACTICE"
      : focus === "book"
        ? "ABOUT / FIELD NOTES"
        : focus === "skills"
          ? "TOOLKIT / FIVE INSTRUMENTS"
          : "SIGNAL / UPLINK";

  const close = () => {
    sfx.back();
    resetCamera();
  };

  return (
    <section
      aria-label={title}
      className="fixed inset-x-2 bottom-2 z-30 flex max-h-[64vh] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0a0d14]/95 text-[#efe6d6] shadow-[0_18px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.22em] text-white/45">{title}</span>
        <button
          type="button"
          onClick={close}
          className="rounded-full border border-white/15 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.18em] text-white/60"
        >
          Close
        </button>
      </div>

      <div className="overflow-y-auto px-4 py-3">
        {focus === "monitor" ? (
          <>
            <div className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto pb-1">
              {projects.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setActiveProject(item.id);
                  }}
                  className="shrink-0 rounded-full border px-3 py-1 font-mono text-[8px] uppercase tracking-[0.14em]"
                  style={{
                    borderColor: item.id === project.id ? item.accent : "rgba(255,255,255,0.14)",
                    color: item.id === project.id ? item.accent : "rgba(239,230,214,0.55)",
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-2xl font-semibold">{project.name}</h2>
              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/40">
                {project.year} · {project.client}
              </span>
            </div>
            <p className="mt-1 text-[12px] text-white/50">{project.subtitle}</p>
            <p className="mt-3 text-[13px] leading-relaxed text-white/75">{project.summary}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {project.metrics.map((metric) => (
                <div key={metric.label} className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-2">
                  <div className="text-base">{metric.value}</div>
                  <div className="font-mono text-[7px] uppercase tracking-[0.12em] text-white/35">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
            <dl className="mt-4 space-y-3">
              {[
                ["The problem", project.challenge],
                ["What we built", project.approach],
                ["What happened", project.outcome],
                ["Note", project.study],
              ].map(([label, body]) => (
                <div key={label}>
                  <dt className="font-mono text-[7.5px] uppercase tracking-[0.2em] text-white/35">{label}</dt>
                  <dd className="mt-1 text-[12.5px] leading-relaxed text-white/65">{body}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.stack.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/12 px-2 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-white/45"
                >
                  {tag}
                </span>
              ))}
            </div>
          </>
        ) : null}

        {focus === "book" ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/35">
                PAGE {page + 1} / {aboutPages.length}
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => {
                    sfx.page();
                    setPage((value) => Math.max(0, value - 1));
                  }}
                  className="rounded-full border border-white/15 px-3 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/60 disabled:opacity-30"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= aboutPages.length - 1}
                  onClick={() => {
                    sfx.page();
                    setPage((value) => Math.min(aboutPages.length - 1, value + 1));
                  }}
                  className="rounded-full border border-white/15 px-3 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/60 disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>
            <h2 className="mt-3 text-2xl font-semibold">{pageData.heading}</h2>
            <span className="mt-1 inline-block h-[2px] w-10 bg-[#b08a56]" />
            <div className="mt-3 space-y-3">
              {pageData.lines.map((line) => (
                <p key={line} className="text-[13px] leading-relaxed text-white/75">
                  {line}
                </p>
              ))}
            </div>
            <div className="mt-4 border-t border-white/10 pt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-white/30">
              {pageData.footer}
            </div>
            <a
              href="/cv.txt"
              download
              onClick={() => sfx.click()}
              className="mt-3 inline-block rounded-full border border-[#b8382a]/60 bg-[#b8382a]/15 px-4 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#ffd7c6]"
            >
              Download CV
            </a>
          </>
        ) : null}

        {focus === "skills" ? (
          <ul className="space-y-3.5">
            {skills.map((skill) => (
              <li key={skill.id}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px]">{skill.name}</span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-white/40">
                    {skill.level} · {skill.years}
                  </span>
                </div>
                <div className="mt-1.5 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${skill.level}%`, background: skill.color }} />
                </div>
                <div className="mt-1 text-[11px] text-white/40">{skill.note}</div>
              </li>
            ))}
          </ul>
        ) : null}

        {focus === "contact" ? (
          <>
            <p className="text-[13px] leading-relaxed text-white/70">
              {profile.availability}. I answer within two working days, Bangkok time.
            </p>
            <a
              href={`mailto:${profile.email}`}
              onClick={() => sfx.click()}
              className="mt-3 block rounded-lg border border-[#7dffc4]/30 bg-[#7dffc4]/10 px-3 py-2.5 font-mono text-[12px] text-[#b9ffe8]"
            >
              {profile.email}
            </a>
            <div className="mt-3 space-y-2">
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="your name"
                className="w-full rounded-lg border border-white/12 bg-black/30 px-3 py-2 text-[12px] outline-none focus:border-[#7dffc4]/50"
              />
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
                placeholder="what are we making?"
                className="w-full resize-none rounded-lg border border-white/12 bg-black/30 px-3 py-2 text-[12px] outline-none focus:border-[#7dffc4]/50"
              />
              <a
                href={`mailto:${profile.email}?subject=${encodeURIComponent(`Signal from ${name || "a visitor"}`)}&body=${encodeURIComponent(message)}`}
                onClick={() => sfx.success()}
                aria-disabled={!message.trim()}
                className={`block rounded-lg border px-3 py-2 text-center font-mono text-[9px] uppercase tracking-[0.2em] ${
                  message.trim()
                    ? "border-[#7dffc4]/60 bg-[#7dffc4]/15 text-[#d7fff2]"
                    : "pointer-events-none border-white/10 text-white/25"
                }`}
              >
                Transmit via mail app
              </a>
              <p className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-white/30">
                Opens your mail app with the text prefilled · nothing sends from this page
              </p>
            </div>
            <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.14em] text-white/30">
              {profile.location} · {dimension === "day" ? "daylight" : "nightfall"}
            </p>
          </>
        ) : null}
      </div>
    </section>
  );
}

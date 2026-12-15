"use client";

import { projects } from "@/lib/content";
import { useExperienceStore } from "@/store/useExperienceStore";
import { sfx } from "@/lib/sfx";

export default function MonitorOS() {
  const activeProject = useExperienceStore((state) => state.activeProject) ?? projects[0].id;
  const setActiveProject = useExperienceStore((state) => state.setActiveProject);
  const project = projects.find((item) => item.id === activeProject) ?? projects[0];
  const index = String(projects.findIndex((item) => item.id === project.id) + 1).padStart(2, "0");

  return (
    <div className="os-shell">
      <div className="os-bar">
        <span className="os-brand">NARIN.OS 2.7</span>
        <span>4 PROJECTS / 2023—2025</span>
        <span className="flex items-center gap-3">
          <span style={{ color: project.accent }}>● ONLINE</span>
          <span>ESC TO STEP BACK</span>
          <span className="os-dots">
            <i />
            <i />
            <i />
          </span>
        </span>
      </div>

      <div className="os-body">
        <aside className="os-rail">
          <div className="os-rail-title">selected work / {projects.length}</div>
          {projects.map((item) => (
            <button
              key={item.id}
              className="os-item"
              data-active={item.id === project.id}
              onClick={() => {
                if (item.id === project.id) return;
                sfx.click();
                setActiveProject(item.id);
              }}
            >
              <span className="glyph" style={{ background: item.accent }}>
                {item.name.slice(0, 1)}
              </span>
              <span className="name">{item.name}</span>
              <span className="yr">{item.year}</span>
            </button>
          ))}
          <div className="os-rail-foot">
            click a project
            <br />
            scroll the study below
            <br />
            <span style={{ color: "rgba(232,227,216,0.18)" }}>try the dimension lever</span>
          </div>
        </aside>

        <section className="os-main">
          <header className="os-head">
            <div>
              <div className="eyebrow">case_study / {index}</div>
              <h3>{project.name}</h3>
              <div className="sub">{project.subtitle}</div>
            </div>
            <div className="meta">
              {project.year}
              <br />
              {project.client}
              <br />
              {project.role}
            </div>
          </header>

          <div className="os-grid">
            <div className="os-scroll">
              <p className="os-summary">{project.summary}</p>
              <div className="os-block">
                <div className="label">the problem</div>
                <p>{project.challenge}</p>
              </div>
              <div className="os-block">
                <div className="label">what we built</div>
                <p>{project.approach}</p>
              </div>
              <div className="os-block">
                <div className="label">what happened</div>
                <p>{project.outcome}</p>
              </div>
              <div className="os-block">
                <div className="label">note</div>
                <p>{project.study}</p>
              </div>
            </div>

            <div className="os-side">
              <div className="os-metrics">
                {project.metrics.map((metric) => (
                  <div className="os-metric" key={metric.label}>
                    <b>{metric.value}</b>
                    <span>{metric.label}</span>
                  </div>
                ))}
              </div>
              <div
                className="os-poster"
                style={{ "--a": project.accent, "--b": project.accentAlt } as React.CSSProperties}
              >
                <span className="poster-name">
                  {project.name} / {project.year}
                </span>
              </div>
              <div className="os-tags">
                {project.stack.map((tag) => (
                  <span className="os-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

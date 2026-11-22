"use client";

import { useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import SocialIcons from "@/components/SocialIcons";
import Cursor from "@/components/Cursor";
import Link from "next/link";
import Image from "next/image";
import { MdArrowOutward, MdTimeline, MdVerified, MdEmojiEvents, MdPlace } from "react-icons/md";
import { config } from "@/data/config";
import { milestones, typeLabels, type MilestoneType } from "@/data/journey";
import "@/app/journey/journey.css";

const filters: { key: "all" | MilestoneType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "hackathon", label: "Hackathons" },
  { key: "achievement", label: "Achievements" },
  { key: "event", label: "Events" },
  { key: "education", label: "Education" },
  { key: "certification", label: "Certifications" },
  { key: "writing", label: "Writing" },
];

export default function JourneyPage() {
  const [active, setActive] = useState<"all" | MilestoneType>("all");

  const stats = useMemo(
    () => [
      { value: milestones.filter((m) => m.types.includes("hackathon")).length, label: "Hackathons" },
      { value: milestones.filter((m) => m.resultTier === "win").length, label: "Top placements" },
      { value: config.certifications.length, label: "Certificates" },
    ],
    []
  );

  const availableFilters = filters.filter(
    (f) => f.key === "all" || milestones.some((m) => m.types.includes(f.key as MilestoneType))
  );

  const groups = useMemo(() => {
    const visible = active === "all" ? milestones : milestones.filter((m) => m.types.includes(active));
    const byYear = new Map<number, typeof milestones>();
    visible.forEach((m) => byYear.set(m.year, [...(byYear.get(m.year) ?? []), m]));
    return [...byYear.entries()].sort((a, b) => b[0] - a[0]);
  }, [active]);

  return (
    <div className="container-main">
      <Cursor />
      <Navbar />
      <SocialIcons />

      <main className="journey-page">
        <header className="journey-heading">
          <span className="journey-eyebrow"><MdTimeline aria-hidden="true" /> Career, learning, and milestones</span>
          <h1>My <span>journey</span></h1>
          <p>The hackathons, events, results and lessons that have shaped my work in AI and software engineering.</p>
        </header>

        <dl className="journey-stats">
          {stats.map((s) => (
            <div key={s.label} className="journey-stat">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="journey-filters" role="group" aria-label="Filter milestones">
          {availableFilters.map((f) => (
            <button
              key={f.key}
              type="button"
              className="journey-filter"
              aria-pressed={active === f.key}
              onClick={() => setActive(f.key)}
              data-cursor="disable"
            >
              {f.label}
            </button>
          ))}
        </div>

        {groups.map(([year, items]) => (
          <section className="journey-year" key={year} aria-labelledby={`year-${year}`}>
            <h2 className="journey-year-label" id={`year-${year}`}>{year}</h2>
            <ol className="journey-timeline" aria-label={`Milestones in ${year}`}>
              {items.map((m) => (
                <li className={`journey-item${m.resultTier === "win" ? " is-win" : ""}`} key={m.title}>
                  <span className="journey-marker" aria-hidden="true" />
                  <article className={`journey-card${m.image ? " has-image" : ""}`}>
                    <div className="journey-card-body">
                      <div className="journey-meta">
                        <time>{m.date}</time>
                        <span className="journey-category">{typeLabels[m.types[0]]}</span>
                        {m.result && (
                          <span className={`journey-result${m.resultTier === "win" ? " win" : ""}`}>
                            {m.resultTier === "win" && <MdEmojiEvents aria-hidden="true" />}
                            {m.result}
                          </span>
                        )}
                      </div>
                      <h3>{m.title}</h3>
                      {m.location && (
                        <p className="journey-location"><MdPlace aria-hidden="true" /> {m.location}</p>
                      )}
                      <p className="journey-description">{m.description}</p>
                      <ul className="journey-tags" aria-label="Skills and topics">
                        {m.tags.map((tag) => <li key={tag}>{tag}</li>)}
                      </ul>
                      {m.links && (
                        <div className="journey-links">
                          {m.links.map((link) => {
                            const external = link.href.startsWith("http") || link.href.includes(".");
                            const isCert = link.kind === "certificate";
                            return (
                              <a
                                key={link.label}
                                href={link.href}
                                className={isCert ? "journey-cert-btn" : undefined}
                                target={external ? "_blank" : undefined}
                                rel={external ? "noopener noreferrer" : undefined}
                              >
                                {isCert && <MdVerified aria-hidden="true" />}
                                {link.label}
                                <MdArrowOutward aria-hidden="true" />
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    {m.image && (
                      <div className="journey-card-media">
                        <Image src={m.image.src} alt={m.image.alt} fill sizes="(max-width: 760px) 100vw, 280px" />
                      </div>
                    )}
                  </article>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <div className="journey-footer">
          <Link href="/certifications">View all certificates</Link>
          <Link href="/">Return to home</Link>
        </div>
      </main>
    </div>
  );
}

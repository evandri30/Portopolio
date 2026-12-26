"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useLenis } from "lenis/react";
import { ArrowUpRight } from "lucide-react";
import DecodeNumber from "@/components/ui/DecodeNumber";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import SpotlightPanel from "@/components/ui/SpotlightPanel";
import { projects } from "@/data/projects";
import { EASE_OUT } from "@/lib/motion";
import { queries } from "@/lib/sql";
import type { Project } from "@/types";

/** Height of the fixed navbar (`h-16`) the pinned block sits under, and of the progress bar below the cards. */
const NAV_H = 64;
const PROGRESS_H = 33;

/**
 * Pins the section on ≥1024px screens and turns vertical scroll into a horizontal gallery.
 * Screens too short to fit the pinned block under the navbar get a sideways-scrolling row instead.
 */
export default function Projects() {
    const sectionRef = useRef<HTMLElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const [distance, setDistance] = useState(0);
    const [desktop, setDesktop] = useState(false);
    const lenis = useLenis();

    useLayoutEffect(() => {
        const mq = window.matchMedia("(min-width: 1024px)");
        const measure = () => {
            const content = contentRef.current;
            const track = trackRef.current;
            const viewport = viewportRef.current;
            if (!content || !track || !viewport) return;
            setDesktop(mq.matches && content.offsetHeight + PROGRESS_H <= window.innerHeight - NAV_H);
            setDistance(Math.max(0, track.scrollWidth - viewport.clientWidth));
        };
        measure();
        const ro = new ResizeObserver(measure);
        if (trackRef.current) ro.observe(trackRef.current);
        mq.addEventListener("change", measure);
        window.addEventListener("resize", measure);
        // Pinning makes this section taller after the browser already jumped to the URL's #hash, so jump there again.
        // On reload and "back" too: Chrome returns to the #hash then, not to the reader's scroll position.
        // Not below lg: nothing is pinned there, and the jump would pull back a reader who scrolled before the scripts loaded.
        const jump = requestAnimationFrame(() => {
            if (mq.matches) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
        });
        return () => {
            cancelAnimationFrame(jump);
            ro.disconnect();
            mq.removeEventListener("change", measure);
            window.removeEventListener("resize", measure);
        };
    }, []);

    // Progress runs over exactly the pinned stretch: from the section reaching the navbar to its end reaching the bottom.
    const { scrollYProgress } = useScroll({ target: sectionRef, offset: [`start ${NAV_H}px`, "end end"] });
    const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.0005 });
    const x = useTransform(smooth, [0, 1], [0, -distance]);
    // The track leans into fast travel (progress/s → degrees, max 3°) and settles upright when scrolling stops.
    const reduce = useReducedMotion();
    const skewX = useTransform(useVelocity(smooth), (v) => (reduce ? 0 : Math.max(-3, Math.min(3, v * 8))));

    const pinned = desktop && distance > 0;

    // Tabbing to a link in a card that is still off to the side: scroll the page to where that card is in view.
    // On the Tab key, not on focus: returning to the browser tab focuses the link again and would pull the reader back here.
    const showFocusedCard = (e: React.KeyboardEvent<HTMLElement>) => {
        const card = (e.target as HTMLElement).closest("article");
        if (!pinned || !card || e.key !== "Tab" || e.ctrlKey || e.altKey || e.metaKey) return;
        // Through Lenis, or a smooth scroll still in progress would overwrite it.
        lenis?.scrollTo(e.currentTarget.offsetTop - NAV_H + Math.min(card.offsetLeft, distance), { immediate: true });
    };

    return (
        <section
            id="projects"
            ref={sectionRef}
            onKeyUp={showFocusedCard}
            className={`relative ${pinned ? "" : "py-24 sm:py-32"}`}
            // Scroll length = horizontal distance + the pinned block's height, so the pin releases right as the last card lands.
            style={pinned ? { height: `calc(${distance}px + 100svh - ${NAV_H}px)` } : undefined}
        >
            <div className={pinned ? "sticky top-16 flex h-[calc(100svh-4rem)] flex-col justify-center" : ""}>
                <div ref={contentRef}>
                    <SectionHeading
                        title="Projects"
                        query={queries.projects}
                        rows={projects.length}
                        className="mb-10 lg:mb-8"
                    />

                    <div ref={viewportRef} className={pinned ? undefined : "lg:overflow-x-auto"}>
                        <motion.div
                            ref={trackRef}
                            style={pinned ? { x, skewX } : undefined}
                            className="flex flex-col gap-5 lg:w-max lg:flex-row lg:gap-6"
                        >
                            {projects.map((project) => (
                                <ProjectCard key={project.title} project={project} />
                            ))}
                        </motion.div>
                    </div>
                </div>

                {pinned && (
                    <div className="mt-8 h-px w-full bg-line" aria-hidden="true">
                        <motion.div style={{ scaleX: smooth }} className="h-px origin-left bg-amber" />
                    </div>
                )}
            </div>
        </section>
    );
}

function ProjectCard({ project }: { project: Project }) {
    const { title, subtitle, period, description, tech, metrics, link } = project;
    const reduce = useReducedMotion();

    return (
        <motion.article
            initial={{ clipPath: "inset(8% 8% 8% 8% round 16px)", opacity: 0 }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0% round 12px)", opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: reduce ? 0 : 1, ease: EASE_OUT }}
            // Wide on purpose: shorter cards let the pinned gallery fit laptop screens (about 730px of page height).
            className="lg:w-[min(42rem,50vw)]"
        >
            <SpotlightPanel className="flex h-full flex-col p-6 sm:p-8 lg:min-h-[min(56svh,26rem)]">
                <div className="flex h-full flex-col">
                    <div className="flex min-h-6 items-center justify-between gap-4">
                        <p className="font-mono text-xs text-muted">{period}</p>
                        {link && (
                            <a
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/link inline-flex shrink-0 items-center gap-1 border-b border-amber/40 pb-0.5 text-sm font-medium text-amber transition-colors hover:border-amber"
                            >
                                {link.label}
                                <ArrowUpRight
                                    className="size-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                                    aria-hidden="true"
                                />
                            </a>
                        )}
                    </div>

                    {/* Side by side (lg), reserve two title lines + the subtitle so every description starts level. */}
                    <Reveal y={12} delay={0.1} className="mt-3 lg:min-h-[7.3rem]">
                        <h3 className="text-3xl leading-[1.02] font-semibold tracking-tight text-text [font-stretch:90%] sm:text-[2.6rem]">
                            {title}
                        </h3>
                        {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
                    </Reveal>
                    <Reveal y={12} delay={0.2} className="mt-5">
                        <p className="text-[15px] leading-relaxed text-text/80">{description}</p>
                    </Reveal>

                    <Reveal y={12} delay={0.3} className="mt-auto pt-8">
                        {metrics && (
                            <dl className="mb-6 flex flex-wrap gap-x-7 gap-y-3">
                                {metrics.map((m) => (
                                    <div key={m.label} className="flex flex-col-reverse">
                                        <dt className="font-mono text-xs text-muted">{m.label}</dt>
                                        <dd className="text-2xl font-semibold tracking-tight text-amber">
                                            <DecodeNumber value={m.value} decimals={m.decimals} suffix={m.suffix} />
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                        <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
                            {tech.map((t, i) => (
                                <Reveal
                                    as="li"
                                    key={t}
                                    row
                                    delay={0.3 + i * 0.05}
                                    className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted"
                                >
                                    {t}
                                </Reveal>
                            ))}
                        </ul>
                    </Reveal>
                </div>
            </SpotlightPanel>
        </motion.article>
    );
}

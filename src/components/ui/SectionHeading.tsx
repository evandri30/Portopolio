"use client";

import { motion } from "framer-motion";
import DecodeNumber from "@/components/ui/DecodeNumber";
import QueryLine from "@/components/ui/QueryLine";
import Reveal from "@/components/ui/Reveal";
import RiseText from "@/components/ui/RiseText";
import { EASE_OUT } from "@/lib/motion";

type SectionHeadingProps = {
    title: string;
    /** The SQL this section "runs", typed above the title. */
    query: string;
    rows?: number;
    className?: string;
};

/** Query types, then the title rises, the rule draws and the row count decodes. Content below never waits on it. */
export default function SectionHeading({ title, query, rows, className = "mb-14" }: SectionHeadingProps) {
    return (
        <div className={className}>
            <QueryLine query={query} className="mb-3" />
            <div className="relative flex items-end justify-between gap-6 pb-5">
                <h2 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl [font-stretch:90%]">
                    <RiseText text={title} delay={0.3} />
                </h2>
                {rows !== undefined && (
                    <Reveal delay={0.55} y={8} className="shrink-0 pb-1.5 font-mono text-xs text-muted">
                        <p>
                            <DecodeNumber value={rows} /> {rows === 1 ? "row" : "rows"}
                        </p>
                    </Reveal>
                )}
                {/* The rule under the heading, drawn left to right. */}
                <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, margin: "-80px 0px" }}
                    transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.35 }}
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-line"
                />
            </div>
        </div>
    );
}

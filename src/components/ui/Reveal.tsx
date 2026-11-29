"use client";

import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";

type RevealProps = {
    children: React.ReactNode;
    className?: string;
    delay?: number;
    /** Lift distance in px. Use a small value for small items (tags, list rows). */
    y?: number;
    as?: keyof typeof tags;
    /** Stream in like a fresh query result row: wiped in left to right, with a brief amber highlight. */
    row?: boolean;
};

const tags = { div: motion.div, li: motion.li };

const FLASH = "rgba(243, 179, 61, 0.14)";
const CLEAR = "rgba(243, 179, 61, 0)";

/**
 * Fades and lifts its children slightly the first time they scroll into view (or, with `row`, wipes them in).
 * For a staggered list, render one per item with `delay={i * step}`.
 */
export default function Reveal({ children, className, delay = 0, y = 24, as = "div", row = false }: RevealProps) {
    const Tag = tags[as] as typeof motion.div;
    // Only read inside `transition`, which never reaches the server HTML, so no hydration mismatch.
    const reduce = useReducedMotion();

    const anim = row
        ? {
              initial: { clipPath: "inset(0 100% 0 0)", backgroundColor: FLASH },
              // Drop the clip afterwards so hover rules and focus outlines that overflow the row stay visible.
              whileInView: { clipPath: "inset(0 0% 0 0)", backgroundColor: CLEAR, transitionEnd: { clipPath: "none" } },
              transition: {
                  duration: reduce ? 0 : 0.6,
                  ease: EASE_OUT,
                  delay,
                  backgroundColor: { duration: reduce ? 0 : 1.1, ease: "easeOut", delay: delay + 0.25 },
              },
          }
        : {
              initial: { opacity: 0, y },
              whileInView: { opacity: 1, y: 0 },
              transition: { duration: 0.8, ease: EASE_OUT, delay },
          };

    return (
        <Tag
            {...anim}
            // Vertical only: a horizontal inset would keep small items near the screen edge hidden forever.
            viewport={{ once: true, margin: "-80px 0px" }}
            className={className}
        >
            {children}
        </Tag>
    );
}

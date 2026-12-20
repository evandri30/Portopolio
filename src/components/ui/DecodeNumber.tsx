"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

type DecodeNumberProps = {
    value: number;
    decimals?: number;
    suffix?: string;
    className?: string;
};

const DURATION = 1.3;

/** Replaces every digit with `fill` (or a random digit), keeping the first `locked` characters as they are. */
function scramble(text: string, locked: number, fill?: string) {
    return [...text]
        .map((ch, i) => (i < locked || ch < "0" || ch > "9" ? ch : (fill ?? String(Math.floor(Math.random() * 10)))))
        .join("");
}

/**
 * A number that "decodes" once it scrolls into view: its digits cycle at random and lock in left to right.
 * The suffix (`%`, `/100`) stays fixed. Writes to the DOM directly (no re-renders).
 */
export default function DecodeNumber({ value, decimals = 0, suffix = "", className }: DecodeNumberProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: "-40px" });
    const reduce = useReducedMotion();
    const num = value.toFixed(decimals);

    // The server renders the final value (no-JS, reduced motion); zero the digits before it scrolls in.
    useEffect(() => {
        const el = ref.current;
        if (el && !reduce && !inView) el.textContent = scramble(num, 0, "0") + suffix;
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only on mount
    }, []);

    useEffect(() => {
        const el = ref.current;
        if (!el || !inView || reduce) return;
        const controls = animate(0, 1, {
            duration: DURATION,
            ease: "linear",
            onUpdate: (p) => {
                el.textContent = scramble(num, Math.floor(p * num.length)) + suffix;
            },
            onComplete: () => {
                el.textContent = num + suffix;
            },
        });
        return () => controls.stop();
    }, [inView, reduce, num, suffix]);

    // The animated span shows zeros and random digits on the way, so assistive tech reads the sr-only copy instead.
    return (
        <>
            <span ref={ref} aria-hidden="true" className={`tabular-nums ${className ?? ""}`}>
                {num + suffix}
            </span>
            <span className="sr-only">{num + suffix}</span>
        </>
    );
}

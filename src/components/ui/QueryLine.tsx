"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

export const PROMPT = "portfolio=# ";

type Token = {
    text: string;
    kind: "keyword" | "string" | "plain";
    /** Character offset where the token starts in the full query. */
    start: number;
};

const KEYWORDS = new Set(["SELECT", "FROM", "WHERE", "ORDER", "GROUP", "BY", "DESC", "ASC"]);

const tokenClass: Record<Token["kind"], string> = {
    keyword: "text-amber",
    string: "text-text",
    plain: "text-muted",
};

/** Splits a query into quoted strings, words and the text between them, so each can be colored. */
export function tokenizeSql(text: string): Token[] {
    let start = 0;
    return (text.match(/'[^']*'|[A-Za-z_]+|[^A-Za-z_']+/g) ?? []).map((part) => {
        const token: Token = {
            text: part,
            kind: part.startsWith("'") ? "string" : KEYWORDS.has(part) ? "keyword" : "plain",
            start,
        };
        start += part.length;
        return token;
    });
}

/**
 * Character count to show, ticking up once `start` is true. Under reduced motion it jumps to `total`.
 * Decided inside the effect, so the server HTML and the first client render stay identical.
 */
export function useTypewriter(total: number, start: boolean, { delay = 0, speed = 28 } = {}) {
    const reduce = useReducedMotion();
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (!start) return;
        if (reduce) {
            const t = setTimeout(() => setCount(total), 0);
            return () => clearTimeout(t);
        }
        let interval: ReturnType<typeof setInterval>;
        const t = setTimeout(() => {
            interval = setInterval(() => {
                setCount((n) => {
                    if (n >= total) {
                        clearInterval(interval);
                        return n;
                    }
                    return n + 1;
                });
            }, speed);
        }, delay);
        return () => {
            clearTimeout(t);
            clearInterval(interval);
        };
    }, [start, reduce, total, delay, speed]);

    return count;
}

/** Renders the first `count` characters of the tokens, keeping syntax colors per token. */
export function TypedText({ tokens, count }: { tokens: Token[]; count: number }) {
    return (
        <>
            {tokens.map((t, i) => {
                const visible = count - t.start;
                if (visible <= 0) return null;
                return (
                    <span key={i} className={tokenClass[t.kind]}>
                        {t.text.slice(0, visible)}
                    </span>
                );
            })}
        </>
    );
}

export function Caret() {
    return (
        <motion.span
            className="ml-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-amber"
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse", ease: "linear" }}
        />
    );
}

/** A psql prompt line that types its query the first time it scrolls into view. Decorative. */
export default function QueryLine({ query, className }: { query: string; className?: string }) {
    const ref = useRef<HTMLParagraphElement>(null);
    const inView = useInView(ref, { once: true, margin: "-80px 0px" });
    const count = useTypewriter(query.length, inView, { speed: 22 });

    return (
        <p ref={ref} aria-hidden="true" className={`grid font-mono text-xs leading-6 sm:text-sm ${className ?? ""}`}>
            {/* The full line, invisible, reserves the final size so wrapping on mobile never shifts the layout. */}
            <span className="invisible col-start-1 row-start-1">
                {PROMPT}
                {query}
            </span>
            <span className="col-start-1 row-start-1">
                <span className="text-muted/60">{PROMPT}</span>
                <TypedText tokens={tokenizeSql(query)} count={count} />
                {inView && count < query.length && <Caret />}
            </span>
        </p>
    );
}

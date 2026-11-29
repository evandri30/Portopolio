"use client";

import { useEffect, useRef } from "react";
import type { EmbeddingScene } from "@/lib/embeddingScene";

type EmbeddingFieldProps = {
    /** Flips to true once the hero query has finished typing; the cloud pulses once. */
    pulse: boolean;
    /** Called with `true` after the first WebGL frame, so the caller can hide its fallback. Must be stable (a state setter). */
    onReady: (ready: boolean) => void;
};

/**
 * SPIKE: ~1,000 "document chunk" vectors drifting in 3D. The pointer is the query vector and its nearest
 * neighbours light up amber, like a pgvector similarity search. Mouse devices only: not started on touch screens,
 * under reduced motion or without WebGL, so the caller's static fallback stays.
 */
export default function EmbeddingField({ pulse, onReady }: EmbeddingFieldProps) {
    const hostRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<EmbeddingScene | null>(null);
    const pulseRef = useRef(false);

    useEffect(() => {
        // Touch screens have no pointer to act as the query, so they keep the static grid and never download three.js.
        const desktop = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
        if (!window.matchMedia(desktop).matches) return;
        let cancelled = false;
        import("@/lib/embeddingScene").then(({ createEmbeddingScene }) => {
            if (cancelled || !hostRef.current) return;
            sceneRef.current = createEmbeddingScene(hostRef.current, () => onReady(true));
            // The query may have finished typing before three.js arrived.
            if (pulseRef.current) sceneRef.current?.pulse();
        });
        return () => {
            cancelled = true;
            sceneRef.current?.dispose();
            sceneRef.current = null;
        };
    }, [onReady]);

    useEffect(() => {
        pulseRef.current = pulse;
        if (pulse) sceneRef.current?.pulse();
    }, [pulse]);

    return <div ref={hostRef} aria-hidden="true" className="absolute inset-0" />;
}

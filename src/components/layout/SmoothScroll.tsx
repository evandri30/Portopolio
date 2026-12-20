"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/**
 * Lenis smooth scrolling for the whole page. Lenis honors `prefers-reduced-motion`
 * on its own (`respectReducedMotion` defaults to true), so no extra check is needed here.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
    return (
        // Anchor jumps use the sections' CSS `scroll-margin-top`, which Lenis already applies; an offset here would add to it.
        <ReactLenis root options={{ lerp: 0.1, anchors: true }}>
            {children}
        </ReactLenis>
    );
}

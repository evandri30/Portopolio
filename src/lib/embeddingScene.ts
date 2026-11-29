// SPIKE (throwaway): hero "embedding space". Only ever loaded through a dynamic import, so three.js
// stays out of the initial bundle.
import {
    BufferAttribute,
    BufferGeometry,
    Group,
    LineBasicMaterial,
    LineSegments,
    PerspectiveCamera,
    Plane,
    Points,
    Raycaster,
    Scene,
    ShaderMaterial,
    Vector2,
    Vector3,
    WebGLRenderer,
} from "three";

/** Nearest neighbours lit per query, like a top-k vector search. */
const K = 8;
const CLUSTERS = 7;
/** Raw sRGB (0–1). ShaderMaterial writes them untouched, so they match the CSS tokens. */
const BASE = [0x6a / 255, 0x7e / 255, 0x9c / 255];
const AMBER = [0xf3 / 255, 0xb3 / 255, 0x3d / 255];

const vertexShader = /* glsl */ `
    attribute float aHighlight;
    uniform float uPixelRatio;
    varying float vHighlight;
    varying float vDepth;
    void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        vHighlight = aHighlight;
        vDepth = -mv.z;
        gl_PointSize = mix(3.4, 7.5, aHighlight) * uPixelRatio * (14.0 / -mv.z);
    }
`;

const fragmentShader = /* glsl */ `
    uniform vec3 uBase;
    uniform vec3 uHot;
    varying float vHighlight;
    varying float vDepth;
    void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = smoothstep(0.5, 0.15, d);
        float near = smoothstep(21.0, 9.0, vDepth);
        float alpha = soft * mix(0.7, 1.0, vHighlight) * mix(0.35, 1.0, near);
        gl_FragColor = vec4(mix(uBase, uHot, vHighlight), alpha);
    }
`;

/** Small seeded PRNG so the cloud looks the same on every visit. */
function mulberry32(seed: number) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export type EmbeddingScene = { pulse: () => void; dispose: () => void };

/** Mounts the scene into `host`. Returns null when WebGL is unavailable, so the caller keeps its fallback. */
export function createEmbeddingScene(host: HTMLElement, onReady: () => void): EmbeddingScene | null {
    let renderer: WebGLRenderer;
    try {
        renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
    } catch {
        return null;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const canvas = renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;opacity:0;transition:opacity 1.4s ease-out";
    host.appendChild(canvas);

    const scene = new Scene();
    const camera = new PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.set(0, 0, 14);
    const group = new Group();
    group.rotation.x = 0.25;
    // Wide screens: sit in the empty space right of the name and above the console. Narrow: centered.
    const wide = host.clientWidth >= 1024;
    group.position.set(wide ? 3.2 : 0, wide ? 1.2 : 0.6, 0);
    scene.add(group);

    // Points: topic clusters plus some loose noise, like real document embeddings. The last slot is the query itself.
    const count = host.clientWidth < 640 ? 600 : 1000;
    const rand = mulberry32(7);
    const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
    const centers = Array.from({ length: CLUSTERS }, () => [
        (rand() * 2 - 1) * 4.5,
        (rand() * 2 - 1) * 2.6,
        (rand() * 2 - 1) * 3.5,
    ]);
    const positions = new Float32Array((count + 1) * 3);
    const highlight = new Float32Array(count + 1);
    for (let i = 0; i < count; i++) {
        const loose = rand() < 0.15;
        const c = centers[i % CLUSTERS];
        positions[i * 3] = loose ? (rand() * 2 - 1) * 7 : c[0] + gauss() * 1.1;
        positions[i * 3 + 1] = loose ? (rand() * 2 - 1) * 4 : c[1] + gauss() * 0.9;
        positions[i * 3 + 2] = loose ? (rand() * 2 - 1) * 5 : c[2] + gauss() * 1.1;
    }
    highlight[count] = 1;

    const pointsGeo = new BufferGeometry();
    const posAttr = new BufferAttribute(positions, 3);
    const hlAttr = new BufferAttribute(highlight, 1);
    pointsGeo.setAttribute("position", posAttr);
    pointsGeo.setAttribute("aHighlight", hlAttr);
    const pointsMat = new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            uPixelRatio: { value: renderer.getPixelRatio() },
            uBase: { value: new Vector3(...BASE) },
            uHot: { value: new Vector3(...AMBER) },
        },
        transparent: true,
        depthWrite: false,
    });
    group.add(new Points(pointsGeo, pointsMat));

    // One segment per neighbour, from the query vector to it.
    const linePositions = new Float32Array(K * 2 * 3);
    const lineGeo = new BufferGeometry();
    const lineAttr = new BufferAttribute(linePositions, 3);
    lineGeo.setAttribute("position", lineAttr);
    const lineMat = new LineBasicMaterial({ color: 0xf3b33d, transparent: true, opacity: 0.55 });
    group.add(new LineSegments(lineGeo, lineMat));

    // Query vector: follows the mouse inside the hero, otherwise drifts on its own (touch screens, idle).
    const raycaster = new Raycaster();
    const plane = new Plane(new Vector3(0, 0, 1), 0);
    const ndc = new Vector2();
    const hit = new Vector3();
    const target = new Vector3();
    const query = new Vector3(0, 0, 0);
    let pointerAt = -Infinity;

    const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = host.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        pointerAt = performance.now();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resize = () => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const bestI = new Int32Array(K);
    const bestD = new Float32Array(K);
    const isNeighbour = new Uint8Array(count);
    let pulseAt = 0;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    let shown = false;

    const frame = () => {
        raf = 0;
        if (!visible) return;
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const t = now / 1000;

        // Query finished typing: the cloud contracts once and releases, as if the query "hit" it.
        let scale = 1;
        if (pulseAt) {
            const p = (now - pulseAt) / 1200;
            if (p < 1) scale = 1 - 0.22 * Math.sin(Math.PI * p);
            else pulseAt = 0;
        }
        group.scale.setScalar(scale);
        group.rotation.y += dt * 0.05;
        group.updateMatrixWorld();

        const mouseActive = now - pointerAt < 2500;
        camera.position.x += ((mouseActive ? ndc.x * 0.6 : 0) - camera.position.x) * 0.03;
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();

        if (mouseActive) {
            raycaster.setFromCamera(ndc, camera);
            if (raycaster.ray.intersectPlane(plane, hit)) target.copy(group.worldToLocal(hit));
        } else {
            target.set(Math.sin(t * 0.23) * 3.2, Math.sin(t * 0.31 + 1) * 1.5, Math.cos(t * 0.19) * 2.2);
        }
        query.lerp(target, 0.08);

        // Top-k by squared distance (brute force is trivial at this size).
        bestD.fill(Infinity);
        bestI.fill(-1);
        for (let i = 0; i < count; i++) {
            const dx = positions[i * 3] - query.x;
            const dy = positions[i * 3 + 1] - query.y;
            const dz = positions[i * 3 + 2] - query.z;
            const d = dx * dx + dy * dy + dz * dz;
            if (d >= bestD[K - 1]) continue;
            let j = K - 1;
            while (j > 0 && bestD[j - 1] > d) {
                bestD[j] = bestD[j - 1];
                bestI[j] = bestI[j - 1];
                j--;
            }
            bestD[j] = d;
            bestI[j] = i;
        }

        isNeighbour.fill(0);
        for (let k = 0; k < K; k++) {
            const i = bestI[k];
            isNeighbour[i] = 1;
            linePositions.set([query.x, query.y, query.z], k * 6);
            linePositions.set([positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]], k * 6 + 3);
        }
        for (let i = 0; i < count; i++) highlight[i] += (isNeighbour[i] - highlight[i]) * 0.12;
        positions.set([query.x, query.y, query.z], count * 3);
        posAttr.needsUpdate = true;
        hlAttr.needsUpdate = true;
        lineAttr.needsUpdate = true;

        renderer.render(scene, camera);
        if (!shown) {
            shown = true;
            canvas.style.opacity = "1";
            onReady();
        }
        raf = requestAnimationFrame(frame);
    };

    // Stop rendering entirely while the hero is scrolled out of view.
    const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) {
            last = performance.now();
            raf = requestAnimationFrame(frame);
        }
    });
    io.observe(host);

    return {
        pulse: () => {
            pulseAt = performance.now();
        },
        dispose: () => {
            cancelAnimationFrame(raf);
            io.disconnect();
            ro.disconnect();
            window.removeEventListener("pointermove", onPointerMove);
            pointsGeo.dispose();
            pointsMat.dispose();
            lineGeo.dispose();
            lineMat.dispose();
            renderer.dispose();
            canvas.remove();
        },
    };
}

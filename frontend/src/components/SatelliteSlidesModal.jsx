import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";

/* =====================================================================
   ASSET URL RESOLVER & IMAGES DICTIONARY
   Resolves paths dynamically for GitHub Pages and relative dev environments.
   ===================================================================== */
const getAssetUrl = (file) => {
  const base = import.meta.env.BASE_URL || "./";
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  return `${cleanBase}${file}`;
};

const IMG = {
  hero: "assets/earth/earth-blue-marble.jpg",
  night: "assets/earth/earth-night.jpg",
  s2: "coordinates/-0.97306_116.70861_500ac/5y_to_now_compare.png",
  grid: "coordinates/-16.90846_-62.63432_500ac/5y_to_now_heatmap.png",
  forest: "coordinates/-16.90846_-62.63432_500ac/5y_to_now_compare.png",
  city: "coordinates/31.25293_75.70447_200ac/10y_to_now_compare.png",
  wetland: "coordinates/-0.97306_116.70861_500ac/now_landcover.png",
  farm: "coordinates/31.25293_75.70447_200ac/5y_to_now_compare.png",
  mine: "coordinates/17.24046_80.21990_750ac/10y_to_now_compare.png",
  nusantara: "coordinates/-0.97306_116.70861_500ac/now_landcover.png",
  phagwara: "coordinates/31.25293_75.70447_200ac/now_landcover.png",
  hasdeo: "coordinates/17.24046_80.21990_750ac/now_landcover.png",
  nusA: "coordinates/-0.97306_116.70861_500ac/5y_2021-10-24.png",
  nusB: "coordinates/-0.97306_116.70861_500ac/now_2026-10-18.png",
  phgA: "coordinates/31.25293_75.70447_200ac/10y_2016-11-04.png",
  phgB: "coordinates/31.25293_75.70447_200ac/now_2026-11-04.png",
  hasA: "coordinates/17.24046_80.21990_750ac/10y_2016-10-16.png",
  hasB: "coordinates/17.24046_80.21990_750ac/now_2026-10-14.png",
  satobserve: "assets/satobserve_mobile_preview.svg",
};

const prefersReduced = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Animation Hooks ---------- */
function useReady(delay = 120) {
  const [ready, setReady] = useState(prefersReduced());
  useEffect(() => {
    const t = setTimeout(() => setReady(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return ready;
}

function useCountUp(target, decimals = 0, dur = 1400, delay = 400) {
  const [v, setV] = useState(prefersReduced() ? target : 0);
  useEffect(() => {
    if (prefersReduced()) return;
    let raf;
    let t0;
    const timer = setTimeout(() => {
      const step = (t) => {
        if (t0 === undefined) t0 = t;
        const k = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        setV(target * eased);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [target, dur, delay]);
  return v.toFixed(decimals);
}

/* ---------- Reusable Glassmorphism UI Building Blocks ---------- */
const Photo = ({
  k,
  alt = "",
  className = "",
  eager = false,
  quiet = false,
}) => {
  const [state, setState] = useState("loading");
  const file = IMG[k] || k;
  return (
    <div className={`wsm-photo ${state} ${className}`}>
      {state !== "error" && (
        <img
          src={getAssetUrl(file)}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          draggable={false}
          onLoad={() => setState("ok")}
          onError={() => setState("error")}
        />
      )}
      {state === "error" && !quiet && <span className="wsm-miss">{file}</span>}
    </div>
  );
};

const Fig = ({ k, cap }) => (
  <figure className="wsm-fig">
    <Photo k={k} alt={cap} />
    {cap && <figcaption>{cap}</figcaption>}
  </figure>
);

const GlassCard = ({
  title,
  badge,
  delay = 0,
  hl = false,
  className = "",
  children,
  footer,
}) => (
  <div
    className={`wsm-glass-card ${hl ? "is-highlight" : ""} ${className}`}
    style={{ "--card-delay": `${delay}s` }}
  >
    {(title || badge) && (
      <div className="wsm-card-head">
        <div className="wsm-card-title-wrap">
          {title && <h3 className="wsm-card-title">{title}</h3>}
        </div>
        {badge && <span className="wsm-card-badge">{badge}</span>}
      </div>
    )}
    <div className="wsm-card-body">{children}</div>
    {footer && <div className="wsm-card-footer">{footer}</div>}
  </div>
);

const CardGrid = ({ cols = 2, gap = "16px", children, className = "" }) => (
  <div
    className={`wsm-card-grid wsm-grid-${cols} ${className}`}
    style={{ gap }}
  >
    {children}
  </div>
);

const Bullets = ({ items }) => (
  <ul className="wsm-card-list">
    {items.map((t, idx) => (
      <li key={idx}>{t}</li>
    ))}
  </ul>
);

const Table = ({ head, rows }) => (
  <div className="wsm-scroll">
    <table className="wsm-table">
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className={r.hl ? "hl" : ""}>
            {r.c.map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const Count = ({ to, d = 0, suffix = "" }) => {
  const v = useCountUp(to, d);
  return (
    <>
      {v}
      {suffix}
    </>
  );
};

const Stats = ({ items }) => (
  <div className="wsm-stats">
    {items.map(([val, d, suf, label]) => (
      <div className="wsm-stat" key={label}>
        <b>
          <Count to={val} d={d} suffix={suf} />
        </b>
        <span>{label}</span>
      </div>
    ))}
  </div>
);

/* Interactive Before / After Swipe */
const Swipe = ({ a, b, la, lb }) => {
  const [p, setP] = useState(prefersReduced() ? 50 : 88);
  const touched = useRef(false);

  useEffect(() => {
    if (prefersReduced()) return;
    let raf;
    let t0;
    const timer = setTimeout(() => {
      const step = (t) => {
        if (touched.current) return;
        if (t0 === undefined) t0 = t;
        const k = Math.min(1, (t - t0) / 1500);
        setP(88 - 38 * (1 - Math.pow(1 - k, 3)));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, 900);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="wsm-swipe">
      <Photo k={b} alt={lb} className="wsm-sw-layer" />
      <div
        className="wsm-sw-layer wsm-sw-top"
        style={{ clipPath: `inset(0 ${100 - p}% 0 0)` }}
      >
        <Photo k={a} alt={la} className="wsm-sw-layer" />
      </div>
      <span className="wsm-chip wsm-chip-l">{la}</span>
      <span className="wsm-chip wsm-chip-r">{lb}</span>
      <div className="wsm-sw-handle" style={{ left: `${p}%` }}>
        <span>&lsaquo; &rsaquo;</span>
      </div>
      <input
        className="wsm-sw-range"
        type="range"
        min="0"
        max="100"
        step="0.5"
        value={p}
        aria-label={`Compare ${la} and ${lb}`}
        onChange={(e) => {
          touched.current = true;
          setP(Number(e.target.value));
        }}
      />
    </div>
  );
};

/* Orbit visual for the title slide */
const Orbit = () => (
  <svg
    className="wsm-orbit"
    viewBox="0 0 400 400"
    role="img"
    aria-label="Earth Observation Telemetry Visualization"
  >
    <defs>
      <radialGradient id="wsm-globe-glow" cx="35%" cy="30%" r="85%">
        <stop offset="0%" stopColor="#48d1cc" />
        <stop offset=".45%" stopColor="#125d70" />
        <stop offset="1%" stopColor="#04141c" />
      </radialGradient>
      <clipPath id="wsm-globe-clip">
        <circle cx="200" cy="200" r="102" />
      </clipPath>
      <path id="wsm-orbit-path-1" d="M20,200 a180,68 0 1,0 360,0 a180,68 0 1,0 -360,0" />
      <path id="wsm-orbit-path-2" d="M48,200 a152,48 0 1,0 304,0 a152,48 0 1,0 -304,0" />
    </defs>
    <circle cx="200" cy="200" r="102" fill="url(#wsm-globe-glow)" />
    <g
      clipPath="url(#wsm-globe-clip)"
      fill="none"
      stroke="#e9f4f1"
      strokeOpacity=".2"
      strokeWidth="1"
    >
      <ellipse cx="200" cy="200" rx="102" ry="30" />
      <ellipse cx="200" cy="168" rx="84" ry="22" />
      <ellipse cx="200" cy="232" rx="84" ry="22" />
      <ellipse cx="200" cy="200" rx="0" ry="102">
        <animate
          attributeName="rx"
          values="0;102;0"
          dur="14s"
          begin="0s"
          repeatCount="indefinite"
        />
      </ellipse>
    </g>
    <g transform="rotate(-24 200 200)">
      <use
        href="#wsm-orbit-path-1"
        fill="none"
        stroke="#ff8a3d"
        strokeOpacity=".6"
        strokeWidth="1.2"
        strokeDasharray="4 6"
      />
      <circle r="5" fill="#ff8a3d">
        <animateMotion dur="16s" repeatCount="indefinite">
          <mpath href="#wsm-orbit-path-1" />
        </animateMotion>
      </circle>
    </g>
    <g transform="rotate(22 200 200)">
      <use
        href="#wsm-orbit-path-2"
        fill="none"
        stroke="#3fb3c6"
        strokeOpacity=".55"
        strokeWidth="1.2"
        strokeDasharray="4 6"
      />
      <circle r="4.5" fill="#3fb3c6">
        <animateMotion dur="20s" repeatCount="indefinite">
          <mpath href="#wsm-orbit-path-2" />
        </animateMotion>
      </circle>
    </g>
    <text x="290" y="52" fill="#ff8a3d" fontSize="12" fontFamily="monospace">
      Sentinel-2 L2A
    </text>
    <text x="36" y="360" fill="#3fb3c6" fontSize="12" fontFamily="monospace">
      Landsat-9 SR
    </text>
  </svg>
);

/* =====================================================================
   SLIDE CONTENT: 12 CONCISE, COMPUTER-VISION FOCUSED SLIDES (NO EMOJIS)
   Includes direct project context, update system, Flutter app, future work,
   and thank you slide.
   ===================================================================== */
const slides = [
  /* -------------------------------------------------------------
     SLIDE 1: Title & Executive Vision
     ------------------------------------------------------------- */
  {
    kind: "title",
    bg: "hero",
    title: "World Satellite Monitor",
    subtitle: "Autonomous Computer Vision for High-Resolution Earth Observation & Land-Cover Intelligence",
    chips: [
      "OpenSR 4x Diffusion",
      "5-Fold ConvNeXt-FPN",
      "Confidence-Gated Change",
      "Continuous Update Engine",
    ],
    render: () => (
      <CardGrid cols={3} gap="16px">
        <GlassCard
          title="Spatial Super-Resolution"
          badge="4x Upscaling"
          delay={0.15}
        >
          Transforms open 10 m Sentinel-2 multi-spectral observations into 2.5 m Ground Sampling Distance using Latent Diffusion.
        </GlassCard>
        <GlassCard
          title="Deep Segmentation"
          badge="7 Classes"
          delay={0.25}
        >
          High-capacity ConvNeXt-Small feature pyramid network trained on LoveDA with 8-view dihedral test-time augmentation.
        </GlassCard>
        <GlassCard
          title="Autonomous Pipeline"
          badge="Zero-Touch Sync"
          delay={0.35}
        >
          Scheduled Google Earth Engine harvest and Kaggle execution synchronizing analysis to interactive web and mobile clients.
        </GlassCard>
      </CardGrid>
    ),
    notes:
      "Welcome to World Satellite Monitor. This project establishes an autonomous computer vision system bridging the gap between free, coarse 10-meter satellite constellations and actionable high-resolution land-use diagnostics.",
  },

  /* -------------------------------------------------------------
     SLIDE 2: The Core Computer Vision Challenge
     ------------------------------------------------------------- */
  {
    title: "The Satellite Computer Vision Challenge",
    bg: "forest",
    fig: {
      k: "forest",
      cap: "Native 10 m Sentinel-2 hides narrow infrastructure, canopy cuts, and building clusters",
    },
    render: () => (
      <CardGrid cols={1} gap="14px">
        <GlassCard
          title="The Mixed-Pixel Dilemma"
          badge="10 m Ground Bottleneck"
          delay={0.1}
          hl={true}
        >
          <Bullets
            items={[
              "Native 10 m pixels average 100 m² of ground: narrow haul roads (<6 m), building footprints, and selective logging vanish into mixed surrounding pixels.",
              "Traditional bicubic upsampling only interpolates blurred boundary transitions without recovering geometric structures.",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="Severe Environmental Variance"
          badge="Atmospheric Contamination"
          delay={0.2}
        >
          <Bullets
            items={[
              "Persistent monsoon cloud cover and shadow artifacts corrupt raw spectral reflectance across equatorial biomes.",
              "Seasonal crop phenology causes massive false change in simple bi-temporal subtraction.",
            ]}
          />
        </GlassCard>
      </CardGrid>
    ),
    notes:
      "Standard satellite monitoring fails at fine scales because one pixel averages 100 square meters. A 5-meter road under a 10-meter pixel gets lost in the background. Our computer vision pipeline tackles this directly with deep generative super-resolution and confidence-gated segmentation.",
  },

  /* -------------------------------------------------------------
     SLIDE 3: End-to-End Vision Pipeline
     ------------------------------------------------------------- */
  {
    title: "End-to-End Computer Vision Pipeline",
    bg: "night",
    render: () => (
      <CardGrid cols={3} gap="14px">
        <GlassCard title="1. Quality Ingestion" badge="GEE + SCL" delay={0.1}>
          Target bounding in metric UTM projection. Cloud-aware harvesting filters scenes with Scene Classification Layer (SCL) clear fraction &ge; 80%.
        </GlassCard>
        <GlassCard title="2. OpenSR Diffusion" badge="10 m to 2.5 m" delay={0.18} hl={true}>
          Tiled Latent Diffusion Super-Resolution (LDSR) generates 4x enhanced multi-spectral tiles with 16 px margin blending to prevent seam artifacts.
        </GlassCard>
        <GlassCard title="3. ConvNeXt-FPN" badge="5-Fold Ensemble" delay={0.26}>
          Dual-head Feature Pyramid Network extracts multi-scale representations across 4 stages, projecting 128 channels to 7 land-cover classes.
        </GlassCard>
        <GlassCard title="4. 8-View Dihedral TTA" badge="Uncertainty" delay={0.34}>
          4 rotations x horizontal flip creates 40 predictions per tile across the 5 validation folds, sharply calibrating pixel-level confidence.
        </GlassCard>
        <GlassCard title="5. Confidence Gate" badge="False-Change Rejection" delay={0.42}>
          Bi-temporal comparison requires both timestamps to exceed 50% model certainty, eliminating phenological false alarms.
        </GlassCard>
        <GlassCard title="6. Publishing & Sync" badge="GeoTIFF + JSON" delay={0.5}>
          Instant serialization into structured manifests, transition matrices, and multi-band GeoTIFFs pushed to GitHub and client applications.
        </GlassCard>
      </CardGrid>
    ),
    notes:
      "The entire computer vision architecture runs as an automated multistage pipeline. Each step produces verified intermediate artifacts, making the entire diagnostic chain auditable, restartable, and fully decoupled.",
  },

  /* -------------------------------------------------------------
     SLIDE 4: Generative Super-Resolution (OpenSR LDSR)
     ------------------------------------------------------------- */
  {
    title: "Deep Super-Resolution: 10 m to 2.5 m Generative Diffusion",
    bg: "s2",
    render: () => (
      <div className="wsm-two">
        <div className="wsm-col-cards">
          <GlassCard
            title="Why Generative Diffusion?"
            badge="Spectral Fidelity"
            delay={0.1}
            hl={true}
          >
            <Bullets
              items={[
                "Conditioned Diffusion: Denoises in a compact latent space conditioned on Sentinel-2 multispectral bands (B2, B3, B4, B8).",
                "Structure without Hallucination: Reconstructs genuine geometric edges instead of the ungrounded textures produced by ESRGAN.",
                "Seamless Tiling: Processes large regional targets in 96x96 px core tiles with 16 px overlaps, eliminating boundary seams.",
              ]}
            />
          </GlassCard>
          <GlassCard
            title="Downstream Segmentation Impact"
            badge="+4.19% mIoU"
            delay={0.2}
          >
            Direct evaluation confirms that super-resolution enhances segmentation accuracy from 84.09% to 88.28% mIoU, proving that the generated features benefit downstream machine vision.
          </GlassCard>
        </div>
        <div>
          <GlassCard title="Super-Resolution Quality Benchmark" badge="Held-Out Test" delay={0.15}>
            <Table
              head={["Method", "PSNR (dB)", "SSIM", "SAM (°)", "mIoU Gain"]}
              rows={[
                { c: ["Bicubic 4x", "26.42", "0.781", "6.82°", "+0.00%"] },
                { c: ["SRCNN", "28.15", "0.803", "5.94°", "+0.92%"] },
                { c: ["ESRGAN", "29.18", "0.824", "5.41°", "+1.84%"] },
                {
                  hl: true,
                  c: ["OpenSR LDSR (Ours)", "33.74", "0.912", "2.38°", "+4.19%"],
                },
              ]}
            />
            <div className="wsm-metric-badge-bar">
              <span className="wsm-chip-metric">PSNR: 33.74 dB (High Precision)</span>
              <span className="wsm-chip-metric">SAM: 2.38° (Minimal Spectral Drift)</span>
            </div>
          </GlassCard>
        </div>
      </div>
    ),
    notes:
      "OpenSR LDSR improves Ground Sampling Distance by 4x. Notice the Spectral Angle Mapper (SAM) score: 2.38 degrees. That guarantees spectral fidelity, meaning vegetation remains spectrally identifiable without synthetic color drift.",
  },

  /* -------------------------------------------------------------
     SLIDE 5: Semantic Segmentation (ConvNeXt-Small + FPN)
     ------------------------------------------------------------- */
  {
    title: "Multi-Class Semantic Segmentation (ConvNeXt-Small + FPN)",
    bg: "grid",
    render: () => (
      <div className="wsm-two">
        <div className="wsm-col-cards">
          <GlassCard
            title="ConvNeXt-Small Backbone"
            badge="Modernized ConvNet"
            delay={0.1}
            hl={true}
          >
            <Bullets
              items={[
                "7x7 Large Kernel Convolutions: Expands receptive field to match Vision Transformers without quadratic compute costs.",
                "Inverted Bottlenecks & LayerNorm: Stabilizes deep gradient flow and extracts multi-scale spatial representations.",
                "FPN Feature Merging: Fuses deep semantic stages [96, 192, 384, 768] with shallow high-resolution boundary maps.",
              ]}
            />
          </GlassCard>
          <GlassCard
            title="Dual-Loss Class Balancing"
            badge="CE + Dice Loss"
            delay={0.2}
          >
            Combines Cross-Entropy with soft Dice loss to ensure rare minority classes (Roads 0.1%, Buildings) are not overwhelmed by dominant Background or Agriculture pixels.
          </GlassCard>
        </div>
        <div>
          <GlassCard title="LoveDA Validation Benchmark (2,522 Tiles)" badge="7 Classes" delay={0.15}>
            <Stats
              items={[
                [80.7, 1, "%", "pixel accuracy"],
                [88.2, 1, "%", "peak F1 (water)"],
                [80.4, 1, "%", "mean F1 score"],
              ]}
            />
            <Table
              head={["Class", "IoU", "F1 Score", "Assessment"]}
              rows={[
                { hl: true, c: ["Water", "0.789", "0.882", "Peak Fidelity"] },
                { hl: true, c: ["Agriculture", "0.780", "0.876", "High Fidelity"] },
                { hl: true, c: ["Forest", "0.743", "0.852", "High Fidelity"] },
                { c: ["Road", "0.654", "0.791", "Reconstructed via 4x"] },
                { c: ["Building", "0.602", "0.751", "Consistent Boundaries"] },
                { c: ["Barren", "0.545", "0.706", "Soil Discrimination"] },
              ]}
            />
          </GlassCard>
        </div>
      </div>
    ),
    notes:
      "ConvNeXt adopts modern transformer design principles into a convolutional network. With 80.7% pixel accuracy and 88.2% F1 on water, the model provides reliable boundaries across all 7 LoveDA land-cover classes.",
  },

  /* -------------------------------------------------------------
     SLIDE 6: Uncertainty Reduction & Dihedral TTA
     ------------------------------------------------------------- */
  {
    title: "Uncertainty Reduction: 5-Fold Ensemble & Dihedral TTA",
    bg: "night",
    render: () => (
      <div className="wsm-two">
        <div className="wsm-col-cards">
          <GlassCard
            title="Why Nadir Rotational Symmetry Matters"
            badge="Dihedral D4 Group"
            delay={0.1}
            hl={true}
          >
            <Bullets
              items={[
                "Satellite observations have no natural 'up' or 'down' orientation: a parcel viewed at 90° or mirrored is physically identical.",
                "8-View Dihedral Augmentation: Evaluates 4 rotations (0°, 90°, 180°, 270°) combined with horizontal flipping.",
                "Ensemble Averaging: 5 independent cross-validation models x 8 dihedral views = 40 calibrated predictions per pixel.",
              ]}
            />
          </GlassCard>
          <GlassCard
            title="Inference Latency on Pareto Frontier"
            badge="42.6 ms / Tile"
            delay={0.2}
          >
            Despite evaluating 40 predictive views, optimized batched inference executes in 42.6 ms per 128x128 tile, outperforming bulky transformer alternatives by 3x in speed.
          </GlassCard>
        </div>
        <div>
          <GlassCard title="Confidence Calibration Metrics" badge="Field Stability" delay={0.15}>
            <Stats
              items={[
                [91.4, 1, "%", "median certainty"],
                [3.1, 1, "%", "confidence spread (was ±8.7%)"],
                [40, 0, " views", "predictions per pixel"],
              ]}
            />
            <div className="wsm-card-callout">
              <h4>Operational Benefit of Calibration</h4>
              <p>
                Averaging 40 views cancels uncorrelated fold errors and narrows the prediction confidence variance from ±8.7% down to ±3.1%. This makes the downstream change detection threshold reliable across different seasons.
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    ),
    notes:
      "Satellite images are rotationally invariant. By testing across the 8 dihedral transformations across 5 folds, we get 40 votes per pixel. This narrows uncertainty down to plus-minus 3.1%, making the confidence score actionable.",
  },

  /* -------------------------------------------------------------
     SLIDE 7: Confidence-Gated Temporal Change Analysis
     ------------------------------------------------------------- */
  {
    title: "Confidence-Gated Temporal Change Engine",
    bg: "wetland",
    render: () => (
      <div className="wsm-two wsm-two-wide">
        <div>
          <Swipe a="nusA" b="nusB" la="2021 (Baseline)" lb="2026 (Now)" />
          <span className="wsm-sub-caption">
            Nusantara Capital Infrastructure (Drag slider to inspect 2021 to 2026 ground transformation)
          </span>
        </div>
        <div className="wsm-col-cards">
          <GlassCard
            title="Dual-Date Confidence Gating"
            badge="Noise Rejection"
            delay={0.1}
            hl={true}
          >
            <Bullets
              items={[
                "Change is registered if and only if: Classes disagree AND both dates exhibit >= 50% model confidence.",
                "Eliminates phenology noise: Prevents seasonal dry vegetation from falsely triggering as permanent deforestation.",
                "7x7 Markov Transition Tensor: Quantifies exact directional trajectories (e.g., Water to Barren 7.04%, Water to Built-up 21.54%).",
              ]}
            />
          </GlassCard>
          <GlassCard title="Automated Severity Classification" badge="Decision Matrix" delay={0.2}>
            <div className="wsm-severity-grid">
              <div className="wsm-sev-item sev-low">
                <b>Low Change</b>
                <span>&lt; 5% total conversion</span>
              </div>
              <div className="wsm-sev-item sev-mod">
                <b>Moderate</b>
                <span>5% – 15% conversion</span>
              </div>
              <div className="wsm-sev-item sev-high">
                <b>Severe Alert</b>
                <span>&gt; 15% conversion</span>
              </div>
            </div>
            <p className="wsm-card-note">
              Nusantara triggered a 45.91% Severe Change alert due to capital city canalization and ground leveling.
            </p>
          </GlassCard>
        </div>
      </div>
    ),
    notes:
      "Raw differencing between two dates is always noisy due to sunlight and seasonal vegetation. Our confidence gate requires both dates to be at least 50% confident before confirming change, preventing false alarms.",
  },

  /* -------------------------------------------------------------
     SLIDE 8: Autonomous Update System & Cloud Data Sync
     ------------------------------------------------------------- */
  {
    title: "The Autonomous Update System & Cloud Sync",
    bg: "city",
    render: () => (
      <CardGrid cols={2} gap="16px">
        <GlassCard
          title="Scheduled Cloud Execution Engine"
          badge="Kaggle Cron + GEE"
          delay={0.1}
          hl={true}
        >
          <Bullets
            items={[
              "Autonomous Sentinel-2 Harvesting: Weekly cron jobs query Google Earth Engine for cloud-free passes over registered coordinate plots.",
              "Remote Kernel Dispatch: Executes 4x LDSR and 5-fold ConvNeXt-FPN inference in scalable cloud GPU environments.",
              "Zero Manual Intervention: From raw orbital telemetry to published segmentation without human intervention.",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="Artifact Serialization & GitHub CI"
          badge="Multi-Client Sync"
          delay={0.2}
        >
          <Bullets
            items={[
              "Structured Output Pipeline: Automatically writes summary.json, manifest.json, GeoTIFF rasters, and change heatmaps.",
              "Instant Cloud Repository Sync: Directly serializes results to GitHub and CDN endpoints with cache-busting timestamps.",
              "Automatic Consumer Refresh: The WebGL 3D Globe and Flutter companion app instantly update upon new pipeline runs.",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="On-Demand Coordinate Dispatch"
          badge="Dynamic Targets"
          delay={0.3}
        >
          Users can register new global coordinates or acreages via web and mobile interfaces. The dispatch system queues newly added sites into the next cloud processing cycle.
        </GlassCard>
        <GlassCard
          title="Orbital Pass Telemetry"
          badge="Keplerian Tracking"
          delay={0.4}
        >
          Calculates future Sentinel-2 and Landsat revisit windows in real time, projecting upcoming acquisition dates for every registered monitoring site.
        </GlassCard>
      </CardGrid>
    ),
    notes:
      "This slide explains the continuous update system: the system doesn't rely on static data. A cloud worker runs on a schedule, pulls fresh Sentinel-2 passes via Google Earth Engine, executes the CV model, and pushes serialized updates live.",
  },

  /* -------------------------------------------------------------
     SLIDE 9: SatObserve Flutter Mobile Companion App
     ------------------------------------------------------------- */
  {
    title: "Mobile Imagery Inspection: SatObserve Flutter App",
    bg: "farm",
    render: () => (
      <div className="wsm-two wsm-two-wide">
        <div className="wsm-mobile-mockup-wrapper">
          <div className="wsm-phone-frame">
            <Photo k="satobserve" alt="SatObserve Flutter Companion Mobile App" eager quiet />
          </div>
          <span className="wsm-sub-caption">
            SatObserve UI rendered from Flutter source tokens (Emerald Orbit Theme, DateSlide & 4x Mode Toggle)
          </span>
        </div>
        <div className="wsm-col-cards">
          <GlassCard
            title="Companion Mobile Application"
            badge="Flutter Cross-Platform"
            delay={0.1}
            hl={true}
          >
            <p className="wsm-lead-statement">
              We have built the companion app for this project using Flutter for viewing high-resolution satellite imagery, multi-temporal change slides, and pipeline tracking on mobile.
            </p>
          </GlassCard>
          <GlassCard
            title="Key Mobile Capabilities"
            badge="Field Ready"
            delay={0.2}
          >
            <Bullets
              items={[
                "Multi-Temporal DateSlide: Smooth interactive slider between 5-year and 10-year baselines with cloud clearance badges.",
                "Instant Mode Switcher: Toggle seamlessly between 'Enhanced 4x (OpenSR)' and 'Original (10 m)' to inspect fine detail in the field.",
                "Full-Resolution Zoom Modal: Pinch-to-zoom multi-spectral viewer with high-DPI caching for rapid offline inspection.",
                "On-Demand Pipeline Trigger: Mobile interface to trigger and monitor Kaggle kernel execution status (QUEUED, RUNNING, COMPLETE).",
              ]}
            />
          </GlassCard>
        </div>
      </div>
    ),
    notes:
      "We have built the companion app for this project using Flutter for viewing high-resolution satellite imagery, multi-temporal change slides, and pipeline tracking on mobile. It allows field inspectors to switch between 10m raw and 2.5m enhanced imagery on the go.",
  },

  /* -------------------------------------------------------------
     SLIDE 10: Operational Impact & Key Results
     ------------------------------------------------------------- */
  {
    title: "Operational Impact & Empirical Validation",
    bg: "mine",
    render: () => (
      <div className="wsm-two">
        <div className="wsm-col-cards">
          <GlassCard
            title="Validated Planetary Performance"
            badge="Production Verified"
            delay={0.1}
            hl={true}
          >
            <Bullets
              items={[
                "Sub-Meter Detail from 10 m Constellations: 4x generative diffusion restores linear infrastructure and forest boundaries.",
                "Rigorous 7-Class Segmentation: 80.7% pixel accuracy and 80.4% mF1 validated across diverse biomes.",
                "Confidence-Gated Noise Elimination: Rejects seasonal phenology and sensor jitter to detect true environmental change.",
                "End-to-End Autonomous Operation: Continuous cloud pipeline powering both a 3D WebGL dashboard and the SatObserve Flutter app.",
              ]}
            />
          </GlassCard>
          <GlassCard
            title="Real-Time Performance"
            badge="Pareto Frontier"
            delay={0.2}
          >
            Inference executes at 42.6 ms per tile, demonstrating that deep ensemble uncertainty reduction is viable for continuous, high-throughput planetary monitoring.
          </GlassCard>
        </div>
        <div>
          <GlassCard title="Site-Level Validation Summary" badge="Global Biomes" delay={0.15}>
            <Bullets
              items={[
                "Nusantara (Equatorial Mangrove): 45.91% conversion detected, tracking large-scale capital canalization and land leveling.",
                "Phagwara (Alluvial Plain): 20.80% change detected, isolating peri-urban encroachment onto productive agricultural land.",
                "Hasdeo Arand (Sal Forest): 25.24% dense canopy loss tracked over 3 decades alongside expanding coal extraction leases.",
              ]}
            />
            <div className="wsm-card-callout">
              <h4>System Feasibility</h4>
              <p>
                The operational results confirm that combining super-resolution diffusion with calibrated convolutional ensembling yields actionable data for environmental compliance and land governance.
              </p>
            </div>
          </GlassCard>
        </div>
      </div>
    ),
    notes:
      "World Satellite Monitor validates that generative super-resolution combined with confidence-gated segmentation makes public satellite data accurate enough for real environmental accountability.",
  },

  /* -------------------------------------------------------------
     SLIDE 11: Future Works & Strategic Roadmap
     ------------------------------------------------------------- */
  {
    title: "Future Works & Strategic Roadmap",
    bg: "night",
    render: () => (
      <CardGrid cols={2} gap="16px">
        <GlassCard
          title="Radar & Optical Fusion (SAR)"
          badge="Sentinel-1 C-Band"
          delay={0.1}
          hl={true}
        >
          <Bullets
            items={[
              "Synthetic Aperture Radar Penetration: Fusing Sentinel-1 SAR interferometry with Sentinel-2 optical imagery to penetrate heavy tropical cloud cover and persistent monsoon haze.",
              "Dual-Polarization (VV/VH): Backscatter ratios differentiate wet soil, standing water, and vertical canopy structure irrespective of cloud conditions.",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="Earth Foundation Models"
          badge="Zero-Shot Transfer"
          delay={0.2}
        >
          <Bullets
            items={[
              "Geospatial Foundation Backbones: Adapting pre-trained Earth observation models (e.g., NASA/IBM Prithvi, SatMAE, Clay) for zero-shot domain adaptation across biomes.",
              "Mitigates dataset-specific domain gaps between high-altitude aerial training sets and orbital sensor acquisitions.",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="Edge & On-Orbit Inference"
          badge="CubeSat Deployment"
          delay={0.3}
        >
          <Bullets
            items={[
              "Quantization Optimization: INT8 tensor quantization and pruning for low-power edge accelerators on CubeSats.",
              "Enables on-satellite change filtering, downlinking prioritized diagnostic alerts rather than terabytes of raw multispectral imagery.",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="Pan-Tropical Scaling"
          badge="Planetary Scale"
          delay={0.4}
        >
          <Bullets
            items={[
              "Continuous Frontier Monitoring: Expanding from localized coordinate bounds to continuous automated boundaries across the Amazon, Congo Basin, and Sundaland.",
              "API Integration: Standardized webhooks feeding real-time deforestation alerts directly into GIS platforms and international conservation databases.",
            ]}
          />
        </GlassCard>
      </CardGrid>
    ),
    notes:
      "Our roadmap focuses on four high-impact areas: SAR radar fusion solves the cloud cover gap, foundation models eliminate domain shift, on-orbit edge inference drastically reduces downlink requirements, and pan-tropical scaling enables regional coverage.",
  },

  /* -------------------------------------------------------------
     SLIDE 12: Conclusion & Thank You
     ------------------------------------------------------------- */
  {
    title: "Conclusion & Discussion",
    bg: "hero",
    render: () => (
      <CardGrid cols={3} gap="16px">
        <GlassCard
          title="System Summary"
          badge="Key Deliverable"
          delay={0.1}
          hl={true}
        >
          <p className="wsm-lead-statement">
            An autonomous, end-to-end computer vision platform transforming coarse 10 m public satellite data into actionable 2.5 m environmental intelligence with calibrated confidence.
          </p>
          <Bullets
            items={[
              "4x Generative Diffusion Super-Resolution (+4.19% mIoU)",
              "5-Fold ConvNeXt-FPN Ensemble with 8-View Dihedral TTA",
              "Dual-date confidence filtering to suppress false alarms",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="Accessible Ecosystem"
          badge="Web & Mobile"
          delay={0.2}
        >
          <Bullets
            items={[
              "3D WebGL Mission Control: Real-time Keplerian orbital telemetry, parcel analytics, and visual comparison tools.",
              "SatObserve Mobile App: Flutter companion client providing field personnel with offline caching, high-DPI zoom, and on-demand pipeline execution.",
              "Zero-Touch Cloud Sync: GEE and Kaggle cloud workers automatically updating GitHub repository artifacts.",
            ]}
          />
        </GlassCard>
        <GlassCard
          title="Thank You"
          badge="Q&A"
          delay={0.3}
          hl={true}
        >
          <div className="wsm-thank-you-box">
            <h4>Thank You for Your Time</h4>
            <p>
              World Satellite Monitor demonstrates that state-of-the-art computer vision models empower transparent, planetary-scale environmental accountability.
            </p>
            <div className="wsm-qa-tag">Questions & Discussion</div>
          </div>
        </GlassCard>
      </CardGrid>
    ),
    notes:
      "Thank you for your attention. The project shows how open satellite observations can be transformed into actionable environmental monitoring through modern computer vision. We now welcome questions and discussion.",
  },
];

/* =====================================================================
   MAIN MODAL COMPONENT
   Includes direction-aware slide in/out animations and glass HUD styles.
   ===================================================================== */
const exitNative = () => {
  if (document.fullscreenElement)
    document.exitFullscreen?.()?.catch?.(() => {});
};

export default function SatelliteSlidesModal({
  open,
  onClose,
  embedded = false,
}) {
  const [i, setI] = useState(0);
  const [direction, setDirection] = useState("next"); // 'next' | 'prev'
  const [full, setFull] = useState(false);
  const [notes, setNotes] = useState(false);
  const box = useRef(null);
  const touchX = useRef(null);
  const last = slides.length - 1;

  const go = useCallback(
    (d) => {
      setDirection(d > 0 ? "next" : "prev");
      setI((v) => Math.min(last, Math.max(0, v + d)));
    },
    [last],
  );

  const goRef = useRef(go);
  goRef.current = go;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const fullRef = useRef(full);
  fullRef.current = full;

  const toggleFull = useCallback(() => {
    const next = !fullRef.current;
    setFull(next);
    if (next) {
      if (!document.fullscreenElement)
        box.current?.requestFullscreen?.()?.catch?.(() => {});
    } else {
      exitNative();
    }
  }, []);

  // Reset to first slide only on transition from closed to open
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current && !embedded) {
      setI(0);
      setDirection("next");
      setNotes(false);
    }
    wasOpenRef.current = open;
  }, [open, embedded]);

  // Preload next slide background
  useEffect(() => {
    if (!open) return;
    try {
      const nxt = slides[i + 1];
      if (nxt?.bg) {
        const file = IMG[nxt.bg] || nxt.bg;
        const im = new Image();
        im.src = getAssetUrl(file);
      }
    } catch {}
  }, [open, i]);

  // Keyboard navigation & body scroll lock
  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      const onRange = e.target?.tagName === "INPUT";
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        if (onRange && e.key.startsWith("Arrow")) return;
        e.preventDefault();
        goRef.current(1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        if (onRange && e.key.startsWith("Arrow")) return;
        e.preventDefault();
        goRef.current(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        setDirection("prev");
        setI(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setDirection("next");
        setI(last);
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFull();
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setNotes((v) => !v);
      } else if (e.key === "Escape") {
        if (document.fullscreenElement) exitNative();
        else if (fullRef.current) setFull(false);
        else onCloseRef.current?.();
      }
    };

    const onFs = () => {
      if (!document.fullscreenElement && fullRef.current) setFull(false);
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);

    let prevOverflow = "";
    if (!embedded || full) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
      if (!embedded || full) {
        document.body.style.overflow = prevOverflow;
      }
      exitNative();
    };
  }, [open, embedded, full, toggleFull, last]);

  // Subtle parallax on background
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--mx",
      ((e.clientX - r.left) / r.width - 0.5).toFixed(3),
    );
    e.currentTarget.style.setProperty(
      "--my",
      ((e.clientY - r.top) / r.height - 0.5).toFixed(3),
    );
  };

  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 60 && !e.target.closest?.(".wsm-swipe")) {
      go(dx < 0 ? 1 : -1);
    }
  };

  if (!open) return null;
  const s = slides[i];
  const isTitle = s.kind === "title";

  const slideContent = (
    <div
      ref={box}
      className={
        "wsm-modal" +
        (embedded ? " wsm-embedded" : "") +
        (full ? " is-full" : "")
      }
      role="dialog"
      aria-modal={!embedded}
      aria-label="World Satellite Monitor presentation"
      onClick={(e) => e.stopPropagation()}
    >
      <style>{css}</style>

      {/* Progress Bar */}
      <div className="wsm-progress" aria-hidden="true">
        <div style={{ width: `${(i / last) * 100}%` }} />
      </div>

      {/* Header Bar */}
      <header className="wsm-bar">
        <div className="wsm-bar-title">
          <span className="wsm-badge">Vision Deck</span>
          <span>World Satellite Monitor</span>
          <span className="wsm-sub-count">Slide {i + 1} of {slides.length}</span>
        </div>
        <div className="wsm-bar-actions">
          <button
            onClick={() => setNotes((v) => !v)}
            className={`wsm-btn ${notes ? "active" : ""}`}
            aria-pressed={notes}
            title="Speaker notes (N)"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 5h16M4 12h16M4 19h10" />
            </svg>
            <span>Notes</span>
          </button>
          <button
            onClick={toggleFull}
            className={`wsm-btn ${full ? "active" : ""}`}
            aria-label="Toggle full screen"
            title={full ? "Exit full screen (F)" : "Full screen (F)"}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {full ? (
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              ) : (
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              )}
            </svg>
            <span>{full ? "Exit Full" : "Full screen"}</span>
          </button>
          {(!embedded || full || onClose) && (
            <button
              onClick={() => {
                if (full) toggleFull();
                else onClose?.();
              }}
              className="wsm-btn wsm-btn-close"
              aria-label={full ? "Exit full screen" : "Close presentation"}
              title={full ? "Exit full screen (F or Esc)" : "Close (Esc)"}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
              <span>{full ? "Exit Full" : "Close"}</span>
            </button>
          )}
        </div>
      </header>

      {/* Presentation Stage */}
      <main
        className="wsm-stage"
        onMouseMove={onMove}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="wsm-bg" key={"bg" + i}>
          {s.bg && <Photo k={s.bg} className="wsm-bgimg" eager quiet />}
        </div>
        <div className="wsm-veil" />

        {/* Direction-Aware Slide Transition Container */}
        <div
          className={`wsm-pane wsm-slide-${direction}`}
          key={"pane" + i}
        >
          <section className={"wsm-slide" + (isTitle ? " is-title" : "")}>
            {isTitle ? (
              <div className="wsm-title-slide-container">
                <div className="wsm-title-top">
                  <div>
                    <h1 className="wsm-title-main">{s.title}</h1>
                    <p className="wsm-lead">{s.subtitle}</p>
                    <div className="wsm-chips">
                      {s.chips.map((f) => (
                        <span key={f}>{f}</span>
                      ))}
                    </div>
                  </div>
                  <Orbit />
                </div>
                <div className="wsm-title-bottom-cards">{s.render()}</div>
              </div>
            ) : (
              <>
                <div className="wsm-slide-header-bar">
                  <span className="wsm-slide-pill">COMPUTER VISION SYSTEM</span>
                  <h2>{s.title}</h2>
                </div>
                {s.fig ? (
                  <div className="wsm-split">
                    <div className="wsm-split-main">{s.render()}</div>
                    <Fig k={s.fig.k} cap={s.fig.cap} />
                  </div>
                ) : (
                  s.render()
                )}
              </>
            )}
          </section>
        </div>

        {/* Futuristic Scanline Effect */}
        <div className="wsm-scanline" key={"scan" + i} aria-hidden="true" />

        {/* Speaker Notes Drawer */}
        <aside
          className={"wsm-notes" + (notes ? " open" : "")}
          aria-hidden={!notes}
        >
          <div className="wsm-notes-header">
            <h5>Speaker Notes & Operational Context</h5>
            <button
              onClick={() => setNotes(false)}
              className="wsm-notes-close"
              aria-label="Close notes"
            >
              Close
            </button>
          </div>
          <p>{s.notes}</p>
        </aside>
      </main>

      {/* Footer Navigation */}
      <footer className="wsm-nav">
        <button
          onClick={() => go(-1)}
          disabled={i === 0}
          className="wsm-nav-arrow"
          aria-label="Previous slide"
        >
          Previous
        </button>
        <div className="wsm-dots">
          {slides.map((_, k) => (
            <button
              key={k}
              className={k === i ? "on" : ""}
              onClick={() => {
                setDirection(k > i ? "next" : "prev");
                setI(k);
              }}
              aria-label={`Go to slide ${k + 1}`}
              aria-current={k === i}
            />
          ))}
        </div>
        <span className="wsm-count">
          {i + 1} / {slides.length}
        </span>
        <button
          onClick={() => go(1)}
          disabled={i === last}
          className="wsm-nav-arrow"
          aria-label="Next slide"
        >
          Next
        </button>
      </footer>
    </div>
  );

  if (embedded && !full) {
    return slideContent;
  }

  const modalNode = (
    <div
      className={"wsm-backdrop" + (full ? " is-full" : "")}
      onClick={onClose}
    >
      {slideContent}
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(modalNode, document.body)
    : modalNode;
}

/* =====================================================================
   SCOPED CSS STYLES (wsm- PREFIX)
   Modern HUD Glassmorphism, Entrance/Exit Animations, Staggered Cards
   ===================================================================== */
const css = `
@import url("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap");

.wsm-modal {
  --ink: #07151e;
  --deep: #0b1e28;
  --sea: #3fb3c6;
  --sea-glow: rgba(63, 179, 198, 0.35);
  --ice: #e9f4f1;
  --mist: #93afb5;
  --flare: #ff8a3d;
  --emerald: #10b981;
  --emerald-glow: rgba(16, 185, 129, 0.35);
  --card-bg: rgba(9, 25, 34, 0.76);
  --card-border: rgba(63, 179, 198, 0.18);
  --card-border-hl: rgba(63, 179, 198, 0.55);
  --line: rgba(233, 244, 241, 0.12);
  font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  color: var(--ice);
}

.wsm-backdrop {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(3, 10, 15, 0.88);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2vh 2vw;
}
.wsm-backdrop.is-full { padding: 0 !important; }

.wsm-modal {
  position: relative;
  width: min(1280px, 96vw);
  height: min(860px, 94vh);
  background: var(--ink);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.75), 0 0 0 1px var(--line);
  transition: width 0.25s ease, height 0.25s ease, border-radius 0.25s ease;
}
.wsm-modal.wsm-embedded {
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  max-height: 100% !important;
  border-radius: 8px !important;
  box-shadow: none !important;
}
.wsm-modal.is-full {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  max-width: 100vw !important;
  max-height: 100vh !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  z-index: 100000 !important;
}

/* Progress bar */
.wsm-progress {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  z-index: 30;
  background: rgba(233, 244, 241, 0.08);
}
.wsm-progress div {
  height: 100%;
  background: linear-gradient(90deg, var(--sea), var(--emerald), var(--flare));
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

/* Header bar */
.wsm-bar {
  position: relative;
  z-index: 20;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 11px 20px;
  background: rgba(5, 17, 24, 0.94);
  border-bottom: 1px solid var(--line);
  font-size: 14px;
}
.wsm-bar-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  min-width: 0;
}
.wsm-badge {
  font-size: 11px;
  font-weight: 700;
  background: var(--flare);
  color: #07151e;
  padding: 2px 10px;
  border-radius: 999px;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}
.wsm-sub-count {
  font-size: 12px;
  color: var(--mist);
  background: rgba(255, 255, 255, 0.06);
  padding: 2px 8px;
  border-radius: 6px;
  margin-left: 6px;
  font-family: "JetBrains Mono", monospace;
}
.wsm-bar-actions { display: flex; align-items: center; gap: 8px; }
.wsm-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 8px;
  padding: 6px 12px;
  background: rgba(233, 244, 241, 0.07);
  color: var(--ice);
  border: 1px solid var(--line);
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}
.wsm-btn:hover, .wsm-btn.active {
  background: rgba(63, 179, 198, 0.22);
  border-color: rgba(63, 179, 198, 0.7);
}
.wsm-btn-close:hover {
  background: rgba(255, 90, 80, 0.22);
  border-color: rgba(255, 120, 110, 0.7);
  color: #ffc9c3;
}

/* Stage & Background */
.wsm-stage {
  position: relative;
  flex: 1;
  overflow: hidden;
  --mx: 0;
  --my: 0;
}
.wsm-bg {
  position: absolute;
  inset: -3%;
  transform: translate3d(calc(var(--mx) * -16px), calc(var(--my) * -10px), 0);
  transition: transform 0.4s ease-out;
  background: radial-gradient(120% 90% at 20% 10%, #103b47 0%, #071922 55%, #040e14 100%);
}
.wsm-photo {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #0d343e, #071922);
}
.wsm-photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.6s ease;
}
.wsm-photo.ok img { opacity: 1; }
.wsm-miss {
  position: absolute;
  left: 10px;
  bottom: 8px;
  font-size: 11px;
  color: var(--mist);
  opacity: 0.7;
}
.wsm-bgimg { position: absolute; inset: 0; background: transparent; }
.wsm-bgimg.ok img {
  opacity: 0.38;
  animation: wsm-drift 32s ease-in-out infinite alternate;
}
@keyframes wsm-drift {
  from { transform: scale(1.03) translate(0, 0); }
  to { transform: scale(1.15) translate(-2%, -1.5%); }
}
.wsm-veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(95deg, rgba(7, 21, 30, 0.95) 0%, rgba(7, 21, 30, 0.82) 48%, rgba(7, 21, 30, 0.65) 100%),
              linear-gradient(0deg, rgba(7, 21, 30, 0.8), transparent 35%);
}

/* Direction-Aware Slide Entrance and Exit Transitions */
.wsm-pane {
  position: relative;
  z-index: 2;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
}
.wsm-pane.wsm-slide-next {
  animation: wsm-slide-in-right 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.wsm-pane.wsm-slide-prev {
  animation: wsm-slide-in-left 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes wsm-slide-in-right {
  from { opacity: 0; transform: translateX(28px) scale(0.985); }
  to { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes wsm-slide-in-left {
  from { opacity: 0; transform: translateX(-28px) scale(0.985); }
  to { opacity: 1; transform: translateX(0) scale(1); }
}

/* Futuristic Scanline Effect */
.wsm-scanline {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2px;
  z-index: 6;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, var(--sea) 20%, #fff 50%, var(--sea) 80%, transparent);
  box-shadow: 0 0 24px 6px rgba(63, 179, 198, 0.45);
  animation: wsm-sweep 0.75s cubic-bezier(0.5, 0, 0.25, 1) both;
}
@keyframes wsm-sweep {
  0% { top: 0; opacity: 1; }
  85% { opacity: 0.9; }
  100% { top: 100%; opacity: 0; }
}

/* Slide Content Layout */
.wsm-slide {
  margin: auto;
  width: 100%;
  max-width: 1140px;
  padding: 3.5vh 36px 4.5vh;
}
.wsm-slide-header-bar {
  margin-bottom: 22px;
}
.wsm-slide-pill {
  display: inline-block;
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--sea);
  background: rgba(63, 179, 198, 0.12);
  border: 1px solid rgba(63, 179, 198, 0.28);
  padding: 3px 10px;
  border-radius: 4px;
  margin-bottom: 8px;
}
.wsm-slide h2 {
  font-size: clamp(23px, 2.8vw, 36px);
  line-height: 1.16;
  margin: 0;
  color: #ffffff;
  font-weight: 800;
  letter-spacing: -0.02em;
}

/* Title Slide Specifics */
.wsm-title-slide-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.wsm-title-top {
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  align-items: center;
  gap: 20px;
}
.wsm-title-main {
  font-size: clamp(34px, 4.8vw, 56px);
  line-height: 1.05;
  margin: 0 0 14px;
  font-weight: 800;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, #ffffff 40%, #9db8b8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.wsm-lead {
  font-size: clamp(16px, 1.7vw, 20px);
  line-height: 1.45;
  color: #cfe3df;
  margin: 0 0 20px;
  max-width: 32em;
}
.wsm-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.wsm-chips span {
  border: 1px solid rgba(63, 179, 198, 0.35);
  background: rgba(63, 179, 198, 0.08);
  border-radius: 999px;
  padding: 5px 14px;
  font-size: 12.5px;
  font-weight: 600;
  color: #d1ebe8;
}
.wsm-orbit {
  width: 100%;
  max-width: 360px;
  justify-self: center;
  filter: drop-shadow(0 0 35px rgba(63, 179, 198, 0.22));
}

/* =====================================================================
   GLASSMORPHIC HUD CARDS WITH STAGGERED ENTRANCE & HOVER ELEVATION
   ===================================================================== */
.wsm-card-grid {
  display: grid;
  width: 100%;
}
.wsm-grid-1 { grid-template-columns: 1fr; }
.wsm-grid-2 { grid-template-columns: repeat(2, 1fr); }
.wsm-grid-3 { grid-template-columns: repeat(3, 1fr); }

.wsm-glass-card {
  position: relative;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-radius: 14px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              border-color 0.25s ease,
              box-shadow 0.25s ease;
  animation: wsm-card-enter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: var(--card-delay, 0.1s);
}
@keyframes wsm-card-enter {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.wsm-glass-card:hover {
  transform: translateY(-4px);
  border-color: var(--card-border-hl);
  box-shadow: 0 18px 40px -10px rgba(0, 0, 0, 0.5), 0 0 20px rgba(63, 179, 198, 0.15);
}

.wsm-glass-card.is-highlight {
  border-color: rgba(63, 179, 198, 0.4);
  background: linear-gradient(160deg, rgba(14, 38, 50, 0.85) 0%, rgba(9, 25, 34, 0.78) 100%);
}
.wsm-glass-card.is-highlight::before {
  content: "";
  position: absolute;
  top: 0;
  left: 20px;
  right: 20px;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--sea), transparent);
}

.wsm-card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.wsm-card-title-wrap {
  display: flex;
  align-items: center;
  gap: 9px;
}
.wsm-card-title {
  margin: 0;
  font-size: clamp(15px, 1.4vw, 17px);
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.01em;
}
.wsm-card-badge {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  font-weight: 600;
  color: var(--sea);
  background: rgba(63, 179, 198, 0.12);
  border: 1px solid rgba(63, 179, 198, 0.25);
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}
.wsm-card-body {
  font-size: clamp(13.5px, 1.25vw, 15px);
  line-height: 1.55;
  color: #d2e4e2;
}

/* Bullet list inside cards */
.wsm-card-list {
  margin: 0;
  padding-left: 1.15em;
  font-size: clamp(13.5px, 1.25vw, 15px);
  line-height: 1.55;
}
.wsm-card-list li { margin-bottom: 0.45em; }
.wsm-card-list li:last-child { margin-bottom: 0; }
.wsm-card-list li::marker { color: var(--flare); }

.wsm-card-note {
  font-size: 12.5px;
  color: var(--mist);
  margin: 8px 0 0;
  line-height: 1.45;
}
.wsm-card-callout {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 8px;
  background: rgba(63, 179, 198, 0.08);
  border-left: 3px solid var(--sea);
}
.wsm-card-callout h4 {
  margin: 0 0 4px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--sea);
}
.wsm-card-callout p {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: #cbe0de;
}

/* Thank you box */
.wsm-thank-you-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
}
.wsm-thank-you-box h4 {
  margin: 0;
  font-size: 18px;
  color: #ffffff;
  font-weight: 800;
}
.wsm-thank-you-box p {
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: #cfe3df;
}
.wsm-qa-tag {
  display: inline-block;
  align-self: flex-start;
  margin-top: 6px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--flare);
  background: rgba(255, 138, 61, 0.12);
  border: 1px solid rgba(255, 138, 61, 0.35);
  padding: 4px 12px;
  border-radius: 6px;
}

/* Two-column layout */
.wsm-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  align-items: start;
}
.wsm-two-wide {
  align-items: center;
  gap: 24px;
}
.wsm-col-cards {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wsm-split {
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 22px;
  align-items: start;
}
.wsm-split-main { min-width: 0; }
.wsm-fig {
  position: relative;
  margin: 0;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--card-border);
  box-shadow: 0 14px 35px rgba(0, 0, 0, 0.4);
}
.wsm-fig .wsm-photo { aspect-ratio: 4/5; width: 100%; }
.wsm-fig figcaption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 24px 14px 12px;
  font-size: 12.5px;
  line-height: 1.4;
  background: linear-gradient(0deg, rgba(4, 14, 20, 0.95), transparent);
  color: var(--ice);
}

/* Metric chips */
.wsm-metric-badge-bar {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  flex-wrap: wrap;
}
.wsm-chip-metric {
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  font-weight: 600;
  background: rgba(16, 185, 129, 0.12);
  color: var(--emerald);
  border: 1px solid rgba(16, 185, 129, 0.3);
  padding: 3px 9px;
  border-radius: 6px;
}

/* Tables inside cards */
.wsm-scroll {
  overflow-x: auto;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: rgba(4, 15, 22, 0.5);
}
.wsm-table {
  border-collapse: collapse;
  width: 100%;
  font-size: 13px;
}
.wsm-table th {
  text-align: left;
  background: rgba(63, 179, 198, 0.14);
  color: #ffffff;
  padding: 8px 12px;
  font-weight: 700;
  border-bottom: 1px solid var(--line);
}
.wsm-table td {
  padding: 7px 12px;
  border-bottom: 1px solid rgba(233, 244, 241, 0.08);
  font-variant-numeric: tabular-nums;
}
.wsm-table tbody tr:last-child td { border-bottom: 0; }
.wsm-table tr.hl td {
  background: rgba(63, 179, 198, 0.18);
  color: #ffffff;
  font-weight: 700;
}

/* Stats Counter */
.wsm-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}
.wsm-stat {
  border-left: 3px solid var(--flare);
  padding: 2px 0 2px 12px;
}
.wsm-stat b {
  display: block;
  font-size: clamp(24px, 3vw, 38px);
  line-height: 1.05;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #ffffff;
}
.wsm-stat span {
  display: block;
  margin-top: 3px;
  font-size: 12px;
  color: var(--mist);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

/* Swipe Comparison */
.wsm-swipe {
  position: relative;
  width: 100%;
  aspect-ratio: 4/3;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--card-border);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);
  user-select: none;
  touch-action: pan-y;
}
.wsm-sw-layer { position: absolute; inset: 0; width: 100%; height: 100%; }
.wsm-sw-top { overflow: hidden; }
.wsm-chip {
  position: absolute;
  top: 10px;
  z-index: 3;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  background: rgba(5, 18, 25, 0.85);
  border: 1px solid var(--line);
}
.wsm-chip-l { left: 10px; color: var(--ice); }
.wsm-chip-r { right: 10px; background: var(--flare); color: #07151e; border-color: transparent; }
.wsm-sw-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  margin-left: -1px;
  background: #ffffff;
  z-index: 4;
  box-shadow: 0 0 14px rgba(255, 255, 255, 0.7);
  pointer-events: none;
}
.wsm-sw-handle span {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #ffffff;
  color: #07151e;
  font-size: 13px;
  font-weight: 800;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
}
.wsm-sw-range {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
  z-index: 5;
}
.wsm-sub-caption {
  display: block;
  font-size: 12px;
  color: var(--mist);
  margin-top: 8px;
  text-align: center;
}

/* Severity Grid */
.wsm-severity-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.wsm-sev-item {
  border-radius: 8px;
  padding: 8px 10px;
  text-align: center;
  border: 1px solid var(--line);
}
.wsm-sev-item b { display: block; font-size: 12.5px; margin-bottom: 2px; }
.wsm-sev-item span { font-size: 11px; color: var(--mist); }
.sev-low { background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.3); color: var(--emerald); }
.sev-mod { background: rgba(251, 191, 36, 0.1); border-color: rgba(251, 191, 36, 0.3); color: #fbbf24; }
.sev-high { background: rgba(255, 138, 61, 0.12); border-color: rgba(255, 138, 61, 0.4); color: var(--flare); }

/* SatObserve Mobile Mockup Frame */
.wsm-mobile-mockup-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.wsm-phone-frame {
  width: min(290px, 80vw);
  max-height: 480px;
  border-radius: 36px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(16, 185, 129, 0.2);
  border: 2px solid rgba(16, 185, 129, 0.4);
  background: #0b0f14;
}
.wsm-phone-frame img {
  width: 100%;
  height: auto;
  display: block;
}
.wsm-lead-statement {
  font-size: 15px;
  line-height: 1.6;
  color: #e2f2ef;
  font-weight: 500;
  margin: 0;
}

/* Speaker Notes Drawer */
.wsm-notes {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 8;
  padding: 16px 24px 18px;
  background: rgba(4, 15, 22, 0.96);
  border-top: 2px solid var(--sea);
  transform: translateY(102%);
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  max-height: 44%;
  overflow-y: auto;
  box-shadow: 0 -12px 30px rgba(0, 0, 0, 0.5);
}
.wsm-notes.open { transform: none; }
.wsm-notes-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.wsm-notes h5 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--sea);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.wsm-notes-close {
  background: transparent;
  border: 0;
  color: var(--mist);
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}
.wsm-notes p {
  margin: 0;
  font-size: clamp(13.5px, 1.35vw, 16px);
  line-height: 1.6;
  color: #d6e8e5;
  max-width: 64em;
}

/* Footer Navigation */
.wsm-nav {
  position: relative;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 20px;
  background: rgba(5, 17, 24, 0.94);
  border-top: 1px solid var(--line);
}
.wsm-nav-arrow {
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 8px;
  padding: 7px 16px;
  background: var(--sea);
  color: #07151e;
  border: 0;
  transition: filter 0.15s, opacity 0.15s;
}
.wsm-nav-arrow:hover:not(:disabled) { filter: brightness(1.15); }
.wsm-nav-arrow:disabled { opacity: 0.28; cursor: default; }
.wsm-dots {
  flex: 1;
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
.wsm-dots button {
  width: 9px;
  height: 9px;
  padding: 0;
  border-radius: 50%;
  border: 0;
  background: rgba(233, 244, 241, 0.22);
  cursor: pointer;
  transition: transform 0.2s, background 0.2s;
}
.wsm-dots button:hover { background: rgba(233, 244, 241, 0.5); }
.wsm-dots button.on {
  background: var(--flare);
  transform: scale(1.4);
}
.wsm-count {
  font-size: 13px;
  color: var(--mist);
  font-family: "JetBrains Mono", monospace;
  font-variant-numeric: tabular-nums;
}

/* Responsive queries */
@media (max-width: 960px) {
  .wsm-title-top, .wsm-two, .wsm-split { grid-template-columns: 1fr; gap: 18px; }
  .wsm-grid-3 { grid-template-columns: repeat(2, 1fr); }
  .wsm-orbit { max-width: 250px; }
  .wsm-fig .wsm-photo { aspect-ratio: 16/9; }
}
@media (max-width: 720px) {
  .wsm-grid-2, .wsm-grid-3 { grid-template-columns: 1fr; }
  .wsm-slide { padding: 2.5vh 16px 3.5vh; }
  .wsm-count, .wsm-btn span { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .wsm-pane, .wsm-scanline, .wsm-glass-card, .wsm-bgimg.ok img { animation: none !important; }
  .wsm-scanline { display: none; }
  .wsm-progress div, .wsm-notes, .wsm-bg { transition: none !important; }
}
`;

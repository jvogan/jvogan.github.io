/* global React, ReactDOM, useTweaks, TweaksPanel, TweakSection, TweakRadio */
const { useMemo, useState, useEffect } = React;

const GITHUB_USER = "jvogan";

// Stable per-deploy cache-buster prefix for opengraph.githubassets.com URLs.
// Different prefixes get their own CDN cache buckets, so we avoid the rate
// limits that hit shared prefixes like "1".
const OG_PREFIX = `${GITHUB_USER}-portfolio`;
const SOCIAL_PREVIEW_VERSION = "19";
const FEATURED_PROJECTS = [
  "structure-factory",
  "motif",
  "obsidian-molbio",
  "mtrack",
  "claude-binder-lane",
  "stereofold",
  "codex-surface-atlas",
  "codex-binder-lane",
  "a-fable-of-codexes",
  "small-molecules",
  "genecluster",
  "ox-driver",
  "trace2fold",
  "model-steering",
];

// Featured repos by category. Order here controls section order on the page,
// and matches the profile README (github.com/jvogan).
// Any public repo NOT listed here is hidden, even if returned by the API.
const PROJECT_GROUPS = [
  {
    key: "biotools",
    title: "BioTools",
    jp: "生命",
    blurb: "Bioinformatics, structural biology, lab tooling",
    repos: ["motif", "obsidian-molbio", "mtrack", "claude-binder-lane", "stereofold", "codex-surface-atlas", "codex-binder-lane", "biovoice", "proteus"],
  },
  {
    key: "biosymphony",
    title: "BioSymphony",
    jp: "交響曲",
    blurb: "Biology toolkits for AI agents · design, prediction, genome mining",
    repos: [
      "small-molecules",
      "structure-factory",
      "bioprospector",
      "genecluster",
      "cryocore",
      "ferm-doe",
    ],
  },
  {
    key: "research",
    title: "Evals & Interpretability",
    jp: "研究",
    blurb: "LLM benchmarks, model steering, interpretability",
    repos: ["trace2fold", "model-steering", "vibethinker-3b-jlens"],
  },
  {
    key: "orchestration",
    title: "Orchestration",
    jp: "指揮",
    blurb: "Agent orchestration · Symphony · Linear · cloud compute",
    repos: [
      "ox-driver",
      "a-fable-of-codexes",
      "symphony-linear-starter",
      "symphony-claude-lane",
      "symphony-neocloud-bridge",
      "telegram-codex-bridge",
    ],
  },
  {
    key: "agent-tools",
    title: "Agent Skills & Local AI",
    jp: "道具",
    blurb: "Agent skills, local speech, dev infra",
    repos: ["ai-chatbot-daneel", "Valar", "whisper-hud", "yt-agent"],
  },
];

// Hand-curated project copy keeps the public page clear even when the GitHub
// API is reachable. Live API data still supplies href, owner, and timestamps.
// Optional `owner` overrides the default `jvogan` owner for cross-org repos.
const FALLBACK_DETAILS = {
  "trace2fold": {
    displayName: "Trace2Fold",
    blurb: "An inverse-folding benchmark for LLMs: design a protein sequence from raw 3D coordinates, with no tools. ESMFold2 and Boltz-2 check how closely it folds into the target shape.",
    tags: ["Python", "inverse-folding", "llm-benchmark"],
    demoHref: "https://jvogan.github.io/trace2fold/",
    demoLabel: "Explore the benchmark",
  },
  "model-steering": {
    displayName: "Model Steering",
    blurb: "Model steering recipes, personalities, and examples, including Golden Gate Bridge Glimmer.",
    tags: ["model-steering", "Qwen", "Muse Glimmer"],
    previewImage: "media/social-previews/model-steering.jpg",
  },
  "vibethinker-3b-jlens": {
    displayName: "VibeThinker-3B J Lens",
    blurb: "Explore VibeThinker-3B layer by layer with a Jacobian lens and an interactive viewer of saved model traces.",
    tags: ["interpretability", "jacobian-lens", "VibeThinker-3B"],
    previewImage: "media/social-previews/vibethinker-3b-jlens.png",
    demoHref: "https://jvogan.github.io/vibethinker-3b-jlens/",
    demoLabel: "Explore the traces",
  },
  "ox-driver": {
    displayName: "Ox Driver",
    blurb: "Let your main coding agent assign work to independent agent harnesses like Pi, OpenCode, OMP, and more.",
    tags: ["agent-skill", "multi-harness", "multi-agent"],
  },
  "a-fable-of-codexes": {
    displayName: "A Fable of Codexes",
    blurb: "Claude Code skill for orchestrating Codex and Claude worker fleets with campaign state, worktrees, review gates, and resumable plans.",
    tags: ["agent-skill", "orchestration", "codex"],
  },
  "small-molecules": {
    displayName: "Small Molecules",
    blurb: "Small-molecule design workflows for AI agents: generate molecules, dock ligands, predict properties, and plan synthesis.",
    tags: ["Python", "small-molecules", "drug-discovery"],
    owner: "BioSymphony",
  },
  "structure-factory": {
    displayName: "Structure Factory",
    blurb: "AI-agent toolkit for structural biology: design binders, predict and compare structures, screen candidates, and run locally or on cloud compute.",
    tags: ["Python", "structural-biology", "binders"],
    owner: "BioSymphony",
  },
  "bioprospector": {
    displayName: "BioProspector",
    blurb: "Biosynthetic route exploration for target molecules: find enzyme and gene candidates and turn pathway ideas into follow-up searches and experiments.",
    tags: ["Python", "biosynthesis", "enzymes"],
    owner: "BioSymphony",
  },
  "genecluster": {
    displayName: "GeneCluster",
    blurb: "Genome-mining workflows for natural products: search public genomes and transcriptomes, compare candidate clusters, and plan follow-up work.",
    tags: ["Python", "genome-mining", "natural-products"],
    owner: "BioSymphony",
  },
  "cryocore": {
    displayName: "CryoCore",
    blurb: "Cryo-EM and cryo-ET workflows for AI agents: reconstruct maps, build and validate models, compare conformations, and make figures.",
    tags: ["Python", "cryo-em", "structural-biology"],
    owner: "BioSymphony",
  },
  "ferm-doe": {
    displayName: "Ferm DoE",
    blurb: "Fermentation experiment design for AI agents: generate designs, analyze results, and plan the next batch.",
    tags: ["Python", "fermentation", "experiment-design"],
    owner: "BioSymphony",
  },
  "symphony-linear-starter": {
    displayName: "Symphony Linear Starter",
    blurb: "Self-improving starter skill / operator toolkit for Codex or Claude Code as orchestrator over Symphony workers + Linear.",
    tags: ["Python", "ai-agent", "claude-code"],
  },
  "symphony-claude-lane": {
    displayName: "Symphony Claude Lane",
    blurb: "Portable skill for adding a Claude Code lane to OpenAI Symphony + Linear workflows.",
    tags: ["Shell", "agent-skill", "linear"],
  },
  "symphony-neocloud-bridge": {
    displayName: "NeoCloud Bridge",
    blurb: "Run agent workflows on cloud compute with preflight checks, cost caps, artifact receipts, and cleanup.",
    tags: ["Python", "cloud-compute", "orchestration"],
  },
  "motif": {
    displayName: "Motif",
    blurb: "A molecular biology workbench for Claude Science and Codex. View maps and alignments, make entries and notes, and more — all without leaving Claude Science or Codex.",
    tags: ["TypeScript", "molecular-biology", "mcp"],
  },
  "obsidian-molbio": {
    displayName: "MolBio",
    blurb: "A molecular biology workbench in Obsidian. View plasmid maps, plan cloning, design primers, and keep your lab notebook and inventory as Markdown notes that you and your AI agents can both use.",
    tags: ["TypeScript", "obsidian-plugin", "mcp"],
    demoHref: "https://jvogan.github.io/obsidian-molbio/",
    demoLabel: "Explore MolBio",
  },
  "mtrack": {
    displayName: "mtrack",
    blurb: "AI-native microscopy analysis. Ask your AI agent to track spots, measure microtubule dynamics, analyze changes over time and across conditions, and go back and forth with tools like ImageJ.",
    tags: ["Python", "microscopy", "mcp"],
  },
  "biovoice": {
    displayName: "BioVoice",
    blurb: "Talk to your protein structures. Voice control for PyMOL, ChimeraX, AlphaFold, and Rosetta on the OpenAI Realtime API.",
    tags: ["TypeScript", "alphafold", "molecular-visualization"],
  },
  "claude-binder-lane": {
    displayName: "Claude Binder Lane",
    blurb: "Design protein binders in Claude Science with the workflow from Anthropic's protein design study. Name a target and a budget, approve the plan, and get ranked candidates and predicted structures.",
    tags: ["Python", "binder-design", "claude-science"],
  },
  "stereofold": {
    displayName: "Stereofold",
    blurb: "View your biological structures in interactive VR with Claude and Codex. Ask for a change by voice or text, and the agent cuts the protein open, colors a chain, or loads the next structure while you watch.",
    tags: ["TypeScript", "webxr", "molecular-visualization"],
  },
  "codex-binder-lane": {
    displayName: "Codex Binder Lane",
    blurb: "Design protein binders in Codex: pick target sites, tools, license, and budget, then get sequences and predicted structures.",
    tags: ["Python", "binder-design", "codex"],
  },
  "codex-surface-atlas": {
    displayName: "Codex Surface Atlas",
    blurb: "Discover cell-surface targets, screen molecules, and generate protein binders in Codex.",
    tags: ["Python", "drug-discovery", "codex"],
    previewImage: "media/social-previews/codex-surface-atlas.jpg",
    demoHref: "https://surface-atlas-mucinous-colon.biomayflower.chatgpt.site",
  },
  "proteus": {
    displayName: "Proteus",
    blurb: "Structural biology superpowers for AI coding agents: PyMOL, ChimeraX, AlphaFold DB, RCSB PDB, UniProt, and Rosetta workflows.",
    tags: ["Python", "structural-biology"],
  },
  "ai-chatbot-daneel": {
    displayName: "Daneel",
    blurb: "Skill that scaffolds a multi-model chatbot for Telegram or Discord. Claude, GPT, Gemini, and OpenAI-compatible backends. Only approved users can reach it, with prompt injection blocked by default.",
    tags: ["Python", "ai-agent", "ai-safety"],
  },
  "Valar": {
    displayName: "Valar",
    blurb: "Local speech stack for Apple Silicon: TTS, ASR, forced alignment, voices, daemon, and MCP bridge.",
    tags: ["Swift", "apple-silicon", "asr"],
  },
  "telegram-codex-bridge": {
    displayName: "Telegram Codex Bridge",
    blurb: "Local-first bridge: OpenAI Codex Desktop ↔ Telegram bot. Text, files, voice notes, and optional realtime calls.",
    tags: ["TypeScript", "codex", "local-first"],
  },
  "whisper-hud": {
    displayName: "WhisperHUD",
    blurb: "System-wide voice-to-text for macOS. Hold a hotkey, speak, text appears at your cursor. OpenAI / Gemini / Apple Speech / local — bring your own keys.",
    tags: ["Python", "accessibility", "byok"],
  },
  // No display name: the README calls it yt-agent too, so the slug is the name.
  // It is the only card that keeps the mono treatment, which reads as deliberate
  // rather than as a second tier.
  "yt-agent": {
    blurb: "AI agent tool for terminal-first YouTube search, downloads, catalogs, and clips, built on yt-dlp.",
    tags: ["Python", "ai-agent", "agent-skill"],
  },
};

function repoToProject(repo) {
  const tags = [];
  if (repo.language) tags.push(repo.language);
  (repo.topics || []).slice(0, 2).forEach((t) => tags.push(t));
  return {
    name: repo.name,
    blurb: repo.description || "// no transmission log",
    tags: tags.length ? tags : ["REPO"],
    href: repo.html_url,
    owner: repo.owner?.login || GITHUB_USER,
    createdAt: repo.created_at,
  };
}

function projectFromFallback(name) {
  const fb = FALLBACK_DETAILS[name];
  if (!fb) return null;
  const owner = fb.owner || GITHUB_USER;
  return {
    name,
    displayName: fb.displayName,
    blurb: fb.blurb,
    tags: fb.tags,
    href: `https://github.com/${owner}/${name}`,
    owner,
  };
}

function buildGroups(repoMap) {
  return PROJECT_GROUPS
    .map((g) => {
      const projects = g.repos
        .map((name) => {
          const base = repoMap[name] || projectFromFallback(name);
          if (!base) return null;
          const curated = FALLBACK_DETAILS[name] || {};
          return {
            ...base,
            displayName: curated.displayName || base.displayName,
            blurb: curated.blurb || base.blurb,
            tags: curated.tags || base.tags,
            previewImage: curated.previewImage,
            demoHref: curated.demoHref,
            demoLabel: curated.demoLabel,
            category: g.title,
            categoryKey: g.key,
            categoryJp: g.jp,
          };
        })
        .filter(Boolean);
      return { ...g, projects };
    })
    .filter((g) => g.projects.length > 0);
}

function flattenGroups(groups) {
  return groups.flatMap((g) => g.projects);
}

function prioritizeFeatured(projects) {
  const rank = new Map(FEATURED_PROJECTS.map((name, i) => [name, i]));
  return projects
    .map((project, index) => ({ project, index }))
    .sort((a, b) => {
      const aRank = rank.has(a.project.name) ? rank.get(a.project.name) : FEATURED_PROJECTS.length;
      const bRank = rank.has(b.project.name) ? rank.get(b.project.name) : FEATURED_PROJECTS.length;
      return aRank - bRank || a.index - b.index;
    })
    .map(({ project }) => project);
}

// Motif remains the portfolio lead. The other projects are newest first, but
// only when every row came from the API. Fallback rows carry no createdAt, so a
// partial API response keeps the declared order instead of sinking those cards.
function sortByCreated(projects) {
  const ordered = projects.every((p) => p.createdAt)
    ? [...projects].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    : projects;
  return prioritizeFeatured(ordered);
}

async function fetchRepoMap() {
  const sources = [
    `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`,
    `https://api.github.com/orgs/BioSymphony/repos?per_page=100&sort=updated`,
  ];
  const map = {};
  let anyOk = false;
  for (const url of sources) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) continue;
      anyOk = true;
      const data = await res.json();
      for (const repo of data) {
        if (repo.fork || repo.archived) continue;
        if (!map[repo.name]) map[repo.name] = repoToProject(repo);
      }
    } catch (_) {
      // ignore; fall through to fallback content
    }
  }
  if (!anyOk) throw new Error("GitHub API unreachable");
  return map;
}

// Everything a card displays (title, blurb, tags, href, owner) comes from
// FALLBACK_DETAILS; the only thing the live API adds is the newest-first
// ordering. build.sh resolves that ordering once and hands the same list to
// both renderers — to Node through the __INITIAL_ORDER__ scope variable
// prerender.mjs injects, and to the browser through the JSON script tag it
// emits — so the pre-rendered markup and the first client render agree.
function readInitialOrder() {
  if (typeof __INITIAL_ORDER__ !== "undefined" && Array.isArray(__INITIAL_ORDER__)) {
    return __INITIAL_ORDER__;
  }
  if (typeof document === "undefined") return null;
  const el = document.getElementById("initial-order");
  if (!el) return null;
  try {
    const parsed = JSON.parse(el.textContent);
    return Array.isArray(parsed) ? parsed : null;
  } catch (_) {
    return null;
  }
}

// The footer year comes from the build, not from the reader's clock: calling
// `new Date()` in both renderers would disagree across a year boundary and put
// a real hydration mismatch in the footer. Falls back to the current year when
// the page is served without a prerender.
function readBuildYear() {
  if (typeof __BUILD_YEAR__ !== "undefined" && __BUILD_YEAR__) return __BUILD_YEAR__;
  if (typeof document !== "undefined") {
    const el = document.getElementById("initial-order");
    const y = el ? Number(el.getAttribute("data-year")) : NaN;
    if (Number.isFinite(y) && y > 0) return y;
  }
  return new Date().getFullYear();
}

// Names absent from `order` keep their declared position, appended after the
// ranked ones, so a repo added to PROJECT_GROUPS after the last build still
// shows up instead of vanishing.
function applyOrder(projects, order) {
  if (!order || !order.length) return prioritizeFeatured(projects);
  const rank = new Map(order.map((name, i) => [name, i]));
  const ranked = projects
    .filter((p) => rank.has(p.name))
    .sort((a, b) => rank.get(a.name) - rank.get(b.name));
  const rest = projects.filter((p) => !rank.has(p.name));
  return prioritizeFeatured([...ranked, ...rest]);
}

// Both post-fetch paths fall back to the order the build baked in, never to the
// declared PROJECT_GROUPS order. The baked order is the last ranking that was
// known good, and it is what the reader is already looking at — dropping to the
// declared order would reshuffle the grid under them a moment after load, which
// is exactly what a partial or failed API response used to do.
function useProjects() {
  const initialOrder = readInitialOrder();
  const [state, setState] = useState(() => ({
    projects: applyOrder(flattenGroups(buildGroups({})), initialOrder),
    status: "fallback",
  }));
  useEffect(() => {
    let cancelled = false;
    fetchRepoMap()
      .then((repoMap) => {
        if (cancelled) return;
        const flat = flattenGroups(buildGroups(repoMap));
        // One of the two GitHub endpoints can succeed while the other fails, in
        // which case the rows are mixed and sortByCreated declines to rank them.
        const projects = flat.every((p) => p.createdAt)
          ? sortByCreated(flat)
          : applyOrder(flat, initialOrder);
        setState({ projects, status: projects.length ? "live" : "fallback" });
      })
      .catch(() => {
        if (cancelled) return;
        setState({
          projects: applyOrder(flattenGroups(buildGroups({})), initialOrder),
          status: "fallback",
        });
      });
    return () => { cancelled = true; };
  }, []);
  return state;
}

// -------------------------------------------------------------
// Card
// -------------------------------------------------------------
function ProjectCard({ project, index }) {
  const href = project.href || `https://github.com/${GITHUB_USER}/${project.name}`;
  // Use the repo's bundled social-preview banner first. GitHub's generated
  // OpenGraph card is only a fallback if a bundled preview is missing.
  const localOg = `${project.previewImage || `media/social-previews/${project.name}.webp`}?v=${SOCIAL_PREVIEW_VERSION}`;
  const ogOwner = project.owner || GITHUB_USER;
  const liveOg = `https://opengraph.githubassets.com/${OG_PREFIX}-${project.name}/${ogOwner}/${project.name}`;
  const onImgError = (e) => {
    if (e.currentTarget.dataset.fallback !== "1") {
      e.currentTarget.dataset.fallback = "1";
      e.currentTarget.src = liveOg;
    }
  };
  // Banners fade in from a hatched plate. A cached image can be complete before
  // React attaches onLoad, so the ref checks for that case too.
  const markLoaded = (e) => e.currentTarget.classList.add("is-loaded");
  const checkCached = (el) => {
    if (el && el.complete && el.naturalWidth > 0) el.classList.add("is-loaded");
  };
  // Curated entries carry a display name; the rest fall back to the repo slug,
  // which is set as code rather than as a serif product title.
  const isSlug = !project.displayName;
  const title = project.displayName || project.name.replace(/-public$/, "");
  // A card with a demo needs sibling links, so the repository and campaign
  // remain separate destinations for pointer and keyboard navigation.
  const Card = project.demoHref ? "article" : "a";
  const cardLink = project.demoHref ? {} : { href, target: "_blank", rel: "noopener noreferrer" };
  return (
    <Card className="card" {...cardLink}>
      {project.category && (
        <span className="card-cat-tag">
          {project.category}
          {project.categoryJp && (
            <span className="card-cat-jp" lang="ja"> · {project.categoryJp}</span>
          )}
        </span>
      )}
      <div className="card-banner">
        <img
          className="card-og"
          src={localOg}
          ref={checkCached}
          onLoad={markLoaded}
          onError={onImgError}
          alt=""
          loading={index < 6 ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      <div className="card-body">
        <h4 className={"card-title" + (isSlug ? " is-slug" : "")}>
          {project.demoHref ? (
            <a className="card-primary-link" href={href} target="_blank" rel="noopener noreferrer">{title}</a>
          ) : title}
        </h4>
        <p className="card-blurb">{project.blurb}</p>
        {project.demoHref && (
          <a className="card-demo-link" href={project.demoHref} target="_blank" rel="noopener noreferrer">
            {project.demoLabel || "Explore example campaign"} <span aria-hidden="true">↗</span>
          </a>
        )}
        <div className="card-foot">
          <div className="card-tags">
            {project.tags.map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
          <span className="card-arrow">開 →</span>
        </div>
      </div>
    </Card>
  );
}

// Episode title cards: the flat, sorted list is dealt back into its groups so
// each group reads as one episode. Order within an episode is the page order
// (featured first, then newest). Old-style numerals as on the title cards.
const EPISODE_NUMERALS = ["壱", "弐", "参", "四", "伍", "六", "七", "八"];

function groupProjects(projects) {
  return PROJECT_GROUPS
    .map((g) => ({ ...g, projects: projects.filter((p) => p.categoryKey === g.key) }))
    .filter((g) => g.projects.length > 0);
}

// -------------------------------------------------------------
// App
// -------------------------------------------------------------
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "vermillion",
  "density": "roomy"
}/*EDITMODE-END*/;

const ACCENTS = {
  vermillion: { hex: "#C22118", label: "朱" },        // Vermillion
  persimmon:  { hex: "#E25822", label: "柿" },        // Persimmon
  sumi:       { hex: "#111111", label: "墨" },        // Ink (sumi)
  coral:      { hex: "#D96B5A", label: "珊瑚" },   // Coral
};

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const accent = (ACCENTS[tweaks.accent] || ACCENTS.vermillion).hex;

  const { projects } = useProjects();
  const isDesktop = useIsDesktop();

  const style = useMemo(() => ({ "--red": accent, "--red-deep": accent }), [accent]);

  return (
    <div className="page" style={style} data-density={tweaks.density}>
      <div className="page-inner">
        <div className="topbar">
          <div className="topbar-left">
            <span>J.VOGAN · <span lang="ja">記録</span></span>
            <span className="hero-lead">
              <span className="rule" />
              <span>BIO × AI · RESEARCH ↔ AGENTS · LAB-IN-THE-LOOP</span>
            </span>
          </div>
          <div className="topbar-right">
            <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://huggingface.co/JacobMolBio" target="_blank" rel="noopener noreferrer">Hugging Face</a>
            <a href="https://x.com/jacobmolbio" target="_blank" rel="noopener noreferrer">X</a>
            <ThemeToggle />
          </div>
        </div>

        <header className="hero" id="main">
          <div className="hero-top">
            <h1 className="hero-name">
              Jacob<br />
              <span className="red">Vogan</span>
            </h1>
            {isDesktop && (
              <figure className="hero-video-figure">
                <a
                  className="hero-video"
                  href="https://github.com/jvogan"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Pixel-art loop: Jacob and his AI agents — Claude as a crab, Codex as a drone — fighting off pathogens, disease, and monstrous threats inside a research lab."
                >
                  <video
                    src="media/lab-runner.mp4?v=2"
                    poster="media/lab-runner-poster.jpg?v=2"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                  />
                </a>
                <figcaption className="hero-video-caption">
                  Lab Runner · J.V. + Claude <span className="muted">(crab)</span> + Codex <span className="muted">(drone)</span> vs. pathogens.
                </figcaption>
              </figure>
            )}
          </div>

          <div className="hero-jp"><span className="jp" lang="ja">生命の特異点</span> ／ <span lang="la">Singularitas biologica</span></div>

          <div className="hero-body">
            <div>
              <p className="hero-bio">
                Building AI tools for life
                science research, including agentic systems for
                bioinformatics, structural biology, biomanufacturing, and
                automated labs. AI progress will ideally speed up the pace
                of research so people can live healthier, longer lives.
              </p>
              <p className="hero-bio hero-bio-secondary">
                Shared repos include harnesses for long-running multi-agent
                work, molecular biology suite tools for researchers, and
                general-purpose AI agent skills.
              </p>
              <div className="hero-meta">
                <div className="row"><span className="label">Working on <span lang="ja">進行中</span></span><span className="val">super powers for biological progress</span></div>
                <div className="row"><span className="label">Stack <span lang="ja">技術</span></span><span className="val">Claude Code · Codex · Gemini · Grok · Muse</span></div>
                <div className="row"><span className="label">Support</span><span className="val"><a href={`https://github.com/sponsors/${GITHUB_USER}`} target="_blank" rel="noopener noreferrer">Sponsor my open-source work</a></span></div>
              </div>
            </div>
            <div className="hero-avatar-wrap">
              <img
                className="hero-avatar"
                src={`https://github.com/${GITHUB_USER}.png?size=480`}
                alt="Jacob Vogan"
                referrerPolicy="no-referrer"
              />
              <div className="hero-avatar-caption">
                <span>J.V. · 2026</span>
                <span className="r">●</span>
              </div>
            </div>
          </div>
        </header>

        <div className="section-head">
          <h2 className="section-title">
            <span>Projects</span>
            <span className="ep"><span lang="ja">作品</span> · SELECTED REPOS</span>
          </h2>
          <div className="section-meta">
            <em lang="la">Tempore dato, quid agendum.</em>
          </div>
        </div>

        {groupProjects(projects || []).map((g, gi, all) => {
          const offset = all.slice(0, gi).reduce((n, x) => n + x.projects.length, 0);
          return (
            <section key={g.key} className="episode" aria-labelledby={`ep-${g.key}`}>
              <div className="episode-head">
                <div className="episode-num" lang="ja">第{EPISODE_NUMERALS[gi] || gi + 1}話</div>
                <div className="episode-row">
                  <h3 className="episode-title" id={`ep-${g.key}`}>
                    <span>{g.title}</span>
                    <span className="jp" lang="ja">{g.jp}</span>
                  </h3>
                  <div className="episode-meta">Episode {String(gi + 1).padStart(2, "0")} · {g.projects.length} repos</div>
                </div>
                <p className="episode-blurb">{g.blurb}</p>
              </div>
              <div className="grid">
                {g.projects.map((p, i) => (
                  <ProjectCard key={p.name} project={p} index={offset + i} />
                ))}
              </div>
            </section>
          );
        })}

        <footer className="footer">
          <div>© {readBuildYear()} · Jacob Vogan</div>
          <div className="footer-links">
            <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noopener noreferrer">
              github.com/<span className="kbd">{GITHUB_USER}</span>
            </a>
            <a href="https://houseofvogan.com/" target="_blank" rel="noopener noreferrer">houseofvogan.com</a>
            <a href="https://biosymphony.github.io/" target="_blank" rel="noopener noreferrer">BioSymphony</a>
            <a href="https://jvogan.github.io/motif-site/">Motif</a>
            <a href="https://huggingface.co/JacobMolBio" target="_blank" rel="noopener noreferrer">Hugging Face</a>
            <a href="https://x.com/jacobmolbio" target="_blank" rel="noopener noreferrer">X</a>
          </div>
        </footer>
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection title="Accent">
          <TweakRadio
            value={tweaks.accent}
            onChange={(v) => setTweak("accent", v)}
            options={[
              { value: "vermillion", label: "Vermillion" },
              { value: "persimmon",  label: "Persimmon"  },
              { value: "coral",      label: "Coral"      },
              { value: "sumi",       label: "Sumi (ink)" },
            ]}
          />
        </TweakSection>
        <TweakSection title="Density">
          <TweakRadio
            value={tweaks.density}
            onChange={(v) => setTweak("density", v)}
            options={[
              { value: "roomy",   label: "Roomy"   },
              { value: "compact", label: "Compact" },
            ]}
          />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

// Light / dark switch. With nothing pinned the page follows the system
// setting (light when the system has no preference). A click pins the other
// theme on html[data-theme] and in localStorage, and the head script in
// index.html restores the pin before first paint. Pinning the theme the system
// already shows clears the pin instead, so the page follows the system again.
// The markup is static so the pre-rendered and hydrated trees agree; CSS
// decides which label shows.
const THEME_COLORS = { light: "#F3F4F5", dark: "#0A0A0A" };
function ThemeToggle() {
  const onClick = () => {
    const root = document.documentElement;
    const systemDark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const pinned = root.getAttribute("data-theme");
    const isDark = pinned ? pinned === "dark" : systemDark;
    const next = isDark ? "light" : "dark";
    const followsSystem = next === (systemDark ? "dark" : "light");
    if (followsSystem) root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", next);
    // One theme-color meta per scheme; a pin paints both with the pinned colour.
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      const own = /dark/.test(m.getAttribute("media") || "") ? "dark" : "light";
      m.setAttribute("content", THEME_COLORS[followsSystem ? own : next]);
    });
    try {
      if (followsSystem) localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch (_) {
      // Storage may be unavailable; the choice still applies for this page.
    }
  };
  return (
    <button type="button" className="theme-toggle" onClick={onClick} aria-label="Switch between light and dark">
      <span className="to-dark"><span lang="ja">夜</span> Dark</span>
      <span className="to-light"><span lang="ja">昼</span> Light</span>
    </button>
  );
}

// Default false so mobile-first SSR/initial paint never includes the video
// element (and never triggers the 1.8 MB MP4 fetch on phones). The effect
// flips it true on desktop after hydration.
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 821px)");
    setIsDesktop(mq.matches);
    const on = (e) => setIsDesktop(e.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return isDesktop;
}

// Mount only in a browser: prerender.mjs evaluates this same file under Node to
// pull `App` out, and there is no document there. Hydrate onto the pre-rendered
// markup when it is present; render fresh when #root is empty.
if (typeof document !== "undefined") {
  const rootEl = document.getElementById("root");
  if (rootEl) {
    if (rootEl.firstChild) ReactDOM.hydrateRoot(rootEl, <App />);
    else ReactDOM.createRoot(rootEl).render(<App />);
  }
}

export const profile = {
  name: "NARIN V.",
  fullName: "Narin Vongthong",
  role: "Creative Technologist",
  location: "Bangkok, TH",
  email: "studio@narinv.dev",
  availability: "Open for select projects — Q1 2027",
  tagline: "I build spatial interfaces that feel like places.",
  bio: "Creative technologist working where design, 3D and the browser meet. Ten years of turning flat screens into rooms you can walk around in.",
  socials: [
    { label: "GitHub", href: "https://github.com" },
    { label: "Are.na", href: "https://are.na" },
    { label: "Read.cv", href: "https://read.cv" },
  ],
};

export type Project = {
  id: string;
  name: string;
  subtitle: string;
  year: string;
  role: string;
  client: string;
  accent: string;
  accentAlt: string;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  study: string;
};

export const projects: Project[] = [
  {
    id: "halo",
    name: "HALO",
    subtitle: "Spatial product OS",
    year: "2025",
    role: "Creative direction · WebGL",
    client: "Forma Living",
    accent: "#ff7a3d",
    accentAlt: "#2a1a12",
    summary:
      "A furniture catalogue rebuilt as a single continuous room: drag a piece, the light changes, the price follows.",
    challenge:
      "Forma's catalogue lived in 2,400 flat photos. Customers could not judge scale, material or how a piece sat in a real room, and returns ran at 19%.",
    approach:
      "One procedural room, six material systems and a physics-backed drag layer. Every SKU streams as a 2.4 MB mesh, decoded off the main thread, then lit with a fake GI probe.",
    outcome:
      "Add-to-cart climbed 38% in the first quarter. Returns dropped nine points. The room kept 60 fps on a three-year-old mid-range Android.",
    metrics: [
      { label: "Add to cart", value: "+38%" },
      { label: "Returns", value: "−9 pts" },
      { label: "Frame budget", value: "16.6ms" },
    ],
    stack: ["Next.js", "R3F", "GLSL", "Draco", "Sanity"],
    study:
      "The hard part was not rendering. It was letting a shopper move a sofa without losing the plot of the room. We gave the drag interaction a gravity well, a soft snap grid and one honest shadow. Everything else stays quiet.",
  },
  {
    id: "tidal",
    name: "TIDAL",
    subtitle: "Audio-reactive installation",
    year: "2024",
    role: "Real-time systems · Sound",
    client: "Bangkok Art Biennale",
    accent: "#57e0d0",
    accentAlt: "#0a2523",
    summary:
      "A twelve-metre LED wall that breathes with an eight-channel field recording of the Chao Phraya river.",
    challenge:
      "The piece had to run for six weeks, unattended, on hardware that could not be touched once the gallery opened.",
    approach:
      "A WebGL canvas driven by a Rust audio analyser over WebSocket. FFT bands map to a three-layer fluid sim; a watchdog reloads the scene if frame time drifts past 22ms for eight seconds.",
    outcome:
      "Six weeks, zero dark days, 71,000 visitors. The watchdog fired twice and recovered in under four seconds.",
    metrics: [
      { label: "Uptime", value: "6 weeks" },
      { label: "Visitors", value: "71k" },
      { label: "Recovery", value: "<4s" },
    ],
    stack: ["Rust", "WebSocket", "WebGL2", "TouchDesigner"],
    study:
      "We tuned the wall for the room, not the screen: contrast falls off at the viewing angle, so the palette lives in a narrow luminance band and the motion is slow enough to read from twenty metres away.",
  },
  {
    id: "mono",
    name: "MONO",
    subtitle: "Editorial WebGL",
    year: "2024",
    role: "Design engineering",
    client: "Mono Journal",
    accent: "#c9b8ff",
    accentAlt: "#171226",
    summary:
      "An independent design journal where each issue is a shader, a grid and a scroll that behaves like turning paper.",
    challenge:
      "The editors wanted a print feel without pretending the web is paper. Long-form reading had to stay fast and accessible.",
    approach:
      "Text is real HTML. The imagery runs in a single offscreen canvas behind it, with per-article shader presets and a reduced-motion path that swaps every effect for a still.",
    outcome:
      "Average read time doubled. Lighthouse accessibility sits at 100 and the whole issue ships under 400 KB before images.",
    metrics: [
      { label: "Read time", value: "2.1×" },
      { label: "A11y", value: "100" },
      { label: "Payload", value: "<400KB" },
    ],
    stack: ["Astro", "OGL", "MDX", "Vercel"],
    study:
      "Every image effect has a fallback: a still, a caption, a credit. The shaders are seasoning, not the meal. That rule let us keep the art direction and still hand the editors something they could publish.",
  },
  {
    id: "atlas",
    name: "ATLAS",
    subtitle: "Generative data sculpture",
    year: "2023",
    role: "Data visualisation · 3D",
    client: "Mekong Climate Lab",
    accent: "#9fd356",
    accentAlt: "#16200c",
    summary:
      "Forty years of river-level data as a single walkable terrain, updated live from public sensor feeds.",
    challenge:
      "The dataset was ugly: gaps, unit changes, three governments, forty years. The audience was policy makers with four minutes.",
    approach:
      "A cleaning pipeline turns the archive into one comparable series. The terrain rebuilds from a texture; flooding years are cut into the mesh as visible scars, not a chart.",
    outcome:
      "Used in three parliamentary briefings. The terrain became the opening image of the lab's annual report.",
    metrics: [
      { label: "Years mapped", value: "40" },
      { label: "Sensors", value: "112" },
      { label: "Briefings", value: "3" },
    ],
    stack: ["Python", "Houdini", "R3F", "D3"],
    study:
      "We stopped trying to show all forty years at once. The camera moves through time instead, and the terrain remembers where the water was. Scale, not numbers, did the arguing.",
  },
];

export type Page = {
  heading: string;
  kicker: string;
  lines: string[];
  footer: string;
};

export const aboutPages: Page[] = [
  {
    heading: "ORIGIN",
    kicker: "01",
    lines: [
      "I started in 2015 animating banners in a Bangkok agency basement, because the motion designer was on holiday.",
      "Flash died. I followed the pixels into WebGL and never really left.",
      "Since then the work has been the same question in different clothes: how do you make a screen feel like somewhere?",
    ],
    footer: "NARIN V. — FIELD NOTES",
  },
  {
    heading: "PRACTICE",
    kicker: "02",
    lines: [
      "I prototype in the browser on day one. Figma is for agreeing; the browser is for finding out.",
      "Every scene gets a frame budget before it gets a moodboard. 16.6ms on a five-year-old phone, then we add light.",
      "I write shaders the way I write copy: short, legible, and with a fallback for when it fails.",
    ],
    footer: "NARIN V. — FIELD NOTES",
  },
  {
    heading: "TIMELINE",
    kicker: "03",
    lines: [
      "2022—now   Independent practice, Bangkok",
      "2019—2022   Lead creative developer, Studio Fold",
      "2017—2019   Interactive developer, Rabbit Digital",
      "2015—2017   Junior, Grey Thailand",
    ],
    footer: "NARIN V. — FIELD NOTES",
  },
  {
    heading: "OFF-SCREEN",
    kicker: "04",
    lines: [
      "I shoot 35mm, mostly doors and stairwells. I keep a notebook of interfaces that exist in real buildings.",
      "Weekends: fix the same bicycle, learn one new shader, cook something with too much fish sauce.",
      "Currently reading: The Poetics of Space, again.",
    ],
    footer: "NARIN V. — FIELD NOTES",
  },
  {
    heading: "PRESS",
    kicker: "05",
    lines: [
      "“The rare portfolio that behaves like architecture.” — It's Nice That, 2025",
      "“Narin treats a frame budget like a moral position.” — Codrops, 2024",
      "“A room, not a page.” — Awwwards jury note, Site of the Day",
    ],
    footer: "NARIN V. — FIELD NOTES",
  },
  {
    heading: "ELSEWHERE",
    kicker: "06",
    lines: [
      "Studio: Bangkok, GMT+7. I work with a small circle of designers, sound people and one very good rigger.",
      "Availability: two project slots in Q1 2027.",
      "Say hello: studio@narinv.dev — or use the terminal across the room.",
    ],
    footer: "NARIN V. — FIELD NOTES",
  },
];

export type Skill = {
  id: string;
  name: string;
  level: number;
  years: string;
  shape: "ico" | "torus" | "tetra" | "octa" | "knot";
  color: string;
  note: string;
};

export const skills: Skill[] = [
  {
    id: "react",
    name: "React",
    level: 96,
    years: "9 yrs",
    shape: "ico",
    color: "#61dafb",
    note: "Concurrent UI, suspense, render budgets",
  },
  {
    id: "three",
    name: "Three.js / R3F",
    level: 94,
    years: "7 yrs",
    shape: "knot",
    color: "#ff7a3d",
    note: "Scene graphs, instancing, post FX",
  },
  {
    id: "ts",
    name: "TypeScript",
    level: 92,
    years: "8 yrs",
    shape: "octa",
    color: "#8ab4ff",
    note: "Strict types across design systems",
  },
  {
    id: "glsl",
    name: "GLSL",
    level: 86,
    years: "6 yrs",
    shape: "tetra",
    color: "#57e0d0",
    note: "SDF, noise, custom scene lighting",
  },
  {
    id: "blender",
    name: "Blender",
    level: 78,
    years: "5 yrs",
    shape: "torus",
    color: "#e6c25c",
    note: "Look-dev, bake, asset pipeline",
  },
];

export const timeline = [
  { year: "2026", role: "Independent practice", org: "Bangkok", note: "Spatial interfaces, real-time 3D" },
  { year: "2022", role: "Lead creative developer", org: "Studio Fold", note: "WebGL, art direction, team of five" },
  { year: "2019", role: "Senior interactive dev", org: "Rabbit Digital", note: "Campaign sites, installations" },
  { year: "2017", role: "Interactive developer", org: "Rabbit Digital", note: "Motion, canvas, prototypes" },
  { year: "2015", role: "Junior developer", org: "Grey Thailand", note: "Banners, microsites, first shaders" },
];

export const dimensions = {
  day: {
    label: "DAY",
    title: "The studio, 14:20",
    note: "Sunlight, sawdust, stale coffee.",
  },
  cyberpunk: {
    label: "NIGHT",
    title: "The studio, 02:47",
    note: "Rain, neon, a server you can hear.",
  },
};

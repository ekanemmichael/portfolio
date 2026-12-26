import hands from "@/assets/work/particle-hands.webp";
import wordflow from "@/assets/work/wordflow.webp";
import stemx from "@/assets/work/stemx-academy.webp";
import lynkyou from "@/assets/work/lynkyou.webp";
import myplanpal from "@/assets/work/myplanpal.webp";

// All site content lives here.

export const profile = {
  name: "Michael Ekanem",
  email: "ekanemmichael100@gmail.com",
  cv: "/Michael-Ekanem-CV.pdf",
  links: [
    { label: "GitHub", href: "https://github.com/ekanemmichael" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/michael-ekanemstemxnigeria" },
    { label: "X", href: "https://x.com/realekanem_" },
  ],
};

export interface Project {
  name: string;
  kind: string;
  summary: string;
  /** The system, in the order data moves through it. */
  pipeline: { step: string; detail: string }[];
  stack: string;
  /** The running product, when there is one. */
  live?: string;
  /** Public code, when there is any. */
  source?: string;
  /** An interactive demo, shown in place of an image. */
  visual?: "globe" | "packet";
  image?: { src: string; width: number; height: number; alt: string };
}

export const projects: Project[] = [
  {
    name: "Pulse Earth",
    kind: "Real-time geospatial visualisation",
    summary:
      "World news as live signals on a WebGL globe. An edge function works around a one-request-per-second API limit, so the client always reads from a warm cache.",
    pipeline: [
      { step: "Ingest", detail: "Edge function rotates through 6 countries per run, throttled to the API rate limit" },
      { step: "Normalise", detail: "Articles geocoded to country and city hotspots" },
      { step: "Cache", detail: "In-memory merge, deduplicated by ID, capped at 200 events" },
      { step: "Render", detail: "60-second polling drives great-circle arcs and pulse rings" },
    ],
    stack: "TypeScript, React, WebGL, react-globe.gl, Deno edge functions",
    source: "https://github.com/ekanemmichael/globe-pulse",
    visual: "globe",
  },
  {
    name: "STEMx Academy",
    kind: "AI-assisted learning platform",
    summary:
      "Children from K1 to K12 learn coding, AI and robotics by building things that work. They program virtual boards in the browser, and an AI mentor gives hints before answers.",
    pipeline: [
      { step: "Unlock", detail: "Lessons open in order, enforced by PostgreSQL functions and row-level security" },
      { step: "Practise", detail: "An Arduino simulator and real Python through Pyodide, both running client-side" },
      { step: "Tutor", detail: "Edge function screens messages, adapts to the learner’s grade and blocks quiz answers" },
      { step: "Grade", detail: "Quizzes scored on the server, so answer keys never reach the browser" },
    ],
    stack: "TypeScript, React 19, PostgreSQL, Supabase, Blockly, Pyodide, Cloudflare Workers",
    live: "https://stemx.academy",
    image: { src: stemx, width: 1440, height: 900, alt: "STEMx Academy home page: a robot on a grid waits for the missing code block that takes it to a star" },
  },
  {
    name: "Particle Hands",
    kind: "Computer vision and physics simulation",
    summary:
      "Bend a neural network with your bare hands. On-device landmark detection drives a spring-damper simulation: a fist pulls nodes in, an open palm scatters them. The particles at the top of this page answer to the same pull and scatter forces.",
    pipeline: [
      { step: "Capture", detail: "Webcam stream, processed entirely in the browser" },
      { step: "Infer", detail: "MediaPipe HandLandmarker tracks two hands on the GPU delegate" },
      { step: "Classify", detail: "Smoothed palm position and fist or open-palm gesture" },
      { step: "Simulate", detail: "Force falloff, spring stiffness and damping per node" },
    ],
    stack: "TypeScript, React, MediaPipe Tasks Vision, WebAssembly, Canvas 2D",
    source: "https://github.com/ekanemmichael/GPU-Particles",
    image: { src: hands, width: 1440, height: 900, alt: "Particle Hands: a glowing layered neural network with force, reach and snap-back controls" },
  },
  {
    name: "lynkYOU",
    kind: "Link-in-bio product on the edge",
    summary:
      "Creators build a page, claim their name and share one link for everything they make. A single Cloudflare Worker serves the app, the API and every public page.",
    pipeline: [
      { step: "Sign in", detail: "Google or emailed one-time codes, stored only as hashes and rate limited" },
      { step: "Claim", detail: "Each handle is unique and checked against the D1 database" },
      { step: "Publish", detail: "Pages saved to D1 and live at lynkyou.page/name" },
      { step: "Share", detail: "HTMLRewriter puts each creator’s name and photo into link previews" },
    ],
    stack: "TypeScript, React, Cloudflare Workers, D1, HTMLRewriter, Google sign-in",
    live: "https://lynkyou.page",
    image: { src: lynkyou, width: 1440, height: 900, alt: "lynkYOU home page with the headline Show up in your own way" },
  },
  {
    name: "WordFlow",
    kind: "Streaming speech recognition with an LLM",
    summary:
      "Hears a sermon and puts the right scripture on screen, with no operator typing. Tiered detection keeps explicit references fast and saves the language model for implied or quoted ones.",
    pipeline: [
      { step: "Listen", detail: "Continuous speech recognition with interim transcripts and auto-restart" },
      { step: "Detect", detail: "Regex tier for explicit references, LLM tier with structured JSON output for the rest" },
      { step: "Resolve", detail: "Chapter-level cache, prefetched while the speaker is mid-sentence" },
      { step: "Broadcast", detail: "BroadcastChannel syncs the operator console and display window" },
    ],
    stack: "TypeScript, React 19, TanStack Start, OpenAI API, Zod, Cloudflare Workers",
    source: "https://github.com/ekanemmichael/wordflowai",
    image: { src: wordflow, width: 1440, height: 900, alt: "WordFlow display screen showing John 3:16" },
  },
  {
    name: "HIL Test Lab",
    kind: "Embedded systems and protocol design",
    summary:
      "Groundwork for a low-cost hardware-in-the-loop test rig. The first milestone is a binary wire protocol with matching C++ and Java codecs, each proven against the other’s output.",
    pipeline: [
      { step: "Serialise", detail: "Fixed 16-byte little-endian packet with hardware timestamp" },
      { step: "Protect", detail: "CRC-16/CCITT-FALSE over bytes 0 to 13" },
      { step: "Frame", detail: "COBS encoding with a zero-byte delimiter, 18 bytes at most" },
      { step: "Verify", detail: "Shared test vector and cross-language interop tests" },
    ],
    stack: "C++20, Java 25, CMake, Maven, JUnit",
    source: "https://github.com/ekanemmichael/hil-testlab",
    visual: "packet",
  },
];

export const alsoBuilt = [
  {
    name: "MyPlanPal",
    detail: "Two-sided marketplace for event vendors, with search by city and category, bookings, and role-based dashboards for clients, vendors and admins.",
    stack: "TypeScript, React, React Query",
    image: { src: myplanpal, width: 560, height: 519, alt: "MyPlanPal home page with a vendor search" },
  },
  {
    name: "Bestower Vision",
    detail: "Object detection on a live camera feed, with inference running client-side. Confidence threshold, class filters and a rolling detection log.",
    stack: "TypeScript, React, TensorFlow.js, COCO-SSD",
    href: "https://github.com/ekanemmichael/bestowervision",
  },
];

// Canonical test vector from hil-testlab/protocol/test-vectors.txt
export const packet = [
  { field: "cmd_id", bytes: ["02"], note: "Inject fault" },
  { field: "channel", bytes: ["07"], note: "Pin index" },
  { field: "flags", bytes: ["34", "12"], note: "0x1234" },
  { field: "timestamp_us", bytes: ["04", "03", "02", "01"], note: "0x01020304" },
  { field: "value", bytes: ["d4", "c3", "b2", "a1"], note: "0xA1B2C3D4" },
  { field: "reserved", bytes: ["00", "00"], note: "Must be zero" },
  { field: "crc16", bytes: ["d6", "6a"], note: "0x6AD6" },
];

export const roles = [
  { role: "Technical Learning and Innovation Specialist", company: "Metcore Digital Technologies", period: "2025 to now", detail: "AI and robotics projects in Python and ROS, and training for technical teams." },
  { role: "Executive Director", company: "STEMx NG", period: "2025 to now", detail: "Lead a STEM, AI and robotics education company. Built its learning platform, STEMx Academy." },
  { role: "Chief Principal Consultant, STEM", company: "Imperial Gate Schools", period: "2026 to now", detail: "STEM strategy, robotics curricula and staff training across the school." },
  { role: "Lead Software Engineer", company: "EnGen Foundation", period: "2024 to 2026", detail: "Seasonal role leading software for the foundation’s technology initiatives." },
  { role: "Director of Information Technology", company: "Whistles Children’s School", period: "2024 to 2025", detail: "Ran school IT and taught Arduino robotics. Students won the People’s Choice Award at the STEMite Zone Fair." },
  { role: "Dream Developer", company: "Moniepoint Group", period: "2024 to 2025", detail: "Apprenticeship in engineering and software infrastructure." },
  { role: "Lead Instructor", company: "STEMx NG", period: "2021 to 2024", detail: "Taught robotics, coding, IoT and physical computing across partner schools." },
];

export const education = [
  { degree: "MEng, Computer Software Engineering", school: "University of the People", period: "2025 to 2027, in progress" },
  { degree: "BSc, Artificial Intelligence", school: "Miva Open University", period: "Since 2026, in progress" },
  { degree: "B.Ed Tech, Science and Technology Education", school: "University of Lagos", period: "2020 to 2025" },
];

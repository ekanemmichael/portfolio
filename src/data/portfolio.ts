import globe from "@/assets/work/globe-pulse.jpg";
import hands from "@/assets/work/particle-hands.jpg";
import wordflow from "@/assets/work/wordflow.jpg";
import smartbiz from "@/assets/work/smartbiz.jpg";
import myplanpal from "@/assets/work/myplanpal.jpg";

// All site content lives here.

export const profile = {
  name: "Michael Ekanem",
  email: "ekanemmichael100@gmail.com",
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
  source: string;
  /** Leave out to show the packet diagram instead. */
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
    image: { src: globe, width: 1036, height: 900, alt: "Pulse Earth: a 3D globe with arcs and pulse rings marking live news signals" },
  },
  {
    name: "Particle Hands",
    kind: "Computer vision and physics simulation",
    summary:
      "Bend a neural network with your bare hands. On-device landmark detection drives a spring-damper simulation: a fist pulls nodes in, an open palm scatters them. The hero of this page runs an adapted version of its engine.",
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
    name: "SmartBiz",
    kind: "Multi-tenant SaaS platform",
    summary:
      "Invoicing, quotes, expenses, CRM and inventory for Nigerian small businesses. Tenant isolation is enforced in the database, not only in the interface.",
    pipeline: [
      { step: "Authenticate", detail: "Email and Google sign-in with role-based access control" },
      { step: "Isolate", detail: "PostgreSQL row-level security on business data" },
      { step: "Process", detail: "Edge functions with HMAC-SHA512 webhook signature checks" },
      { step: "Deliver", detail: "Queued email with a dead-letter queue, AI replies streamed over SSE" },
    ],
    stack: "TypeScript, React, PostgreSQL, Supabase, Deno edge functions, Docker",
    source: "https://github.com/ekanemmichael/smartbizpartners",
    image: { src: smartbiz, width: 1440, height: 900, alt: "SmartBiz landing page with a sample revenue dashboard" },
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
  },
];

export const alsoBuilt = [
  {
    name: "MyPlanPal",
    detail: "Two-sided marketplace for event vendors, with search by city and category, bookings, and role-based dashboards for clients, vendors and admins.",
    stack: "TypeScript, React, React Query",
    image: { src: myplanpal, width: 918, height: 850, alt: "MyPlanPal home page with a vendor search" },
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

export const job = {
  role: "Senior Front-End Developer",
  company: "STEMx NG",
  period: "2022 to 2024",
  points: [
    "Led front-end architecture for education products",
    "Led the JavaScript to TypeScript migration",
    "Built a component library shared across internal products",
    "Mentored junior developers on React",
  ],
};

export const teaching = [
  { value: "500+", label: "students taught" },
  { value: "50+", label: "workshops" },
  { value: "20+", label: "schools and programs" },
];

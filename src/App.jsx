import { useState, useEffect } from "react";

const Icons = {
  realtime: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  ),
  "ai-agent": () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="9" cy="16" r="1.5" fill="#f97316" />
      <circle cx="15" cy="16" r="1.5" fill="#f97316" />
      <path d="M8 11V7a4 4 0 118 0v4" />
    </svg>
  ),
  "saas-api": () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
      <circle cx="8" cy="6" r="1.5" fill="#f97316" />
      <circle cx="16" cy="12" r="1.5" fill="#f97316" />
      <circle cx="12" cy="18" r="1.5" fill="#f97316" />
    </svg>
  ),
  "static-edge": () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
    </svg>
  ),
  ecommerce: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  ),
  background: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
};

const USE_CASES = [
  {
    id: "realtime", title: "Real-Time Collaborative App", subtitle: "Multiplayer, live dashboards, collaborative editors",
    primitives: [
      { id: "workers", label: "Workers", role: "Request routing & static asset serving.", x: 50, y: 12 },
      { id: "durable", label: "Durable Objects", role: "Per-room state coordination & WebSocket management. This is the key unlock — single-threaded execution per 'room' enables real-time sync without external WebSocket servers.", x: 50, y: 38 },
      { id: "d1", label: "D1", role: "Persists document history, session state, and user data with strong consistency.", x: 22, y: 65 },
      { id: "kv", label: "KV", role: "Caches user profiles, room metadata — reads that don't need strong consistency.", x: 78, y: 65 },
    ],
    flows: [
      { from: "workers", to: "durable", label: "WebSocket upgrade", ox: -72 },
      { from: "durable", to: "d1", label: "State persistence", ox: -70 },
      { from: "durable", to: "kv", label: "Metadata reads", ox: 70 },
    ],
    insight: "Durable Objects are what make this possible on Cloudflare. They provide single-threaded coordination per entity (a 'room,' a 'document,' a 'game session') — something that typically requires a separate WebSocket server or a service like Pusher.",
  },
  {
    id: "ai-agent", title: "AI Agent / Chatbot", subtitle: "RAG apps, support agents, AI assistants",
    primitives: [
      { id: "workers", label: "Workers", role: "Request handling, serves the chat UI, orchestrates the AI pipeline.", x: 50, y: 8 },
      { id: "workersai", label: "Workers AI", role: "LLM inference at the edge — no API keys, no cold starts, runs on Cloudflare's GPU fleet.", x: 22, y: 33 },
      { id: "vectorize", label: "Vectorize", role: "Vector similarity search for RAG — finds the most relevant documents for each query.", x: 78, y: 33 },
      { id: "r2", label: "R2", role: "Stores the knowledge base documents. Zero egress fees — critical for large document corpora.", x: 22, y: 60 },
      { id: "d1", label: "D1", role: "Conversation history, user sessions, feedback data.", x: 78, y: 60 },
      { id: "queues", label: "Queues", role: "Async document ingestion — processes and embeds new documents without blocking the chat.", x: 50, y: 85 },
    ],
    flows: [
      { from: "workers", to: "workersai", label: "LLM inference", ox: -70 },
      { from: "workers", to: "vectorize", label: "Semantic search", ox: 70 },
      { from: "workersai", to: "r2", label: "Retrieve docs", ox: -70 },
      { from: "vectorize", to: "d1", label: "Store conversation", ox: 70 },
      { from: "workers", to: "queues", label: "Ingest new docs", ox: 62 },
    ],
    insight: "The full RAG pipeline runs on one platform — no need to stitch together OpenAI + Pinecone + S3 + a separate backend. Workers AI means inference happens at the edge with zero cold starts.",
  },
  {
    id: "saas-api", title: "SaaS API Backend", subtitle: "REST/GraphQL APIs with auth, database, background jobs",
    primitives: [
      { id: "workers", label: "Workers", role: "API request handling, routing, authentication middleware, rate limiting.", x: 50, y: 10 },
      { id: "d1", label: "D1", role: "Primary datastore — user accounts, application data, relational queries.", x: 25, y: 40 },
      { id: "kv", label: "KV", role: "Session tokens, feature flags, cached API responses — sub-millisecond reads.", x: 75, y: 40 },
      { id: "queues", label: "Queues", role: "Background jobs — email sending, webhook delivery, data aggregation.", x: 25, y: 70 },
      { id: "r2", label: "R2", role: "File uploads, user-generated content, export files.", x: 75, y: 70 },
    ],
    flows: [
      { from: "workers", to: "d1", label: "CRUD operations", ox: -70 },
      { from: "workers", to: "kv", label: "Session & cache", ox: 70 },
      { from: "workers", to: "queues", label: "Async jobs", ox: -70 },
      { from: "workers", to: "r2", label: "File storage", ox: 70 },
    ],
    insight: "This is the composition most developers coming from Express + Postgres + Redis + S3 are looking for. Every piece maps 1:1 to what they already know, but globally distributed by default.",
  },
  {
    id: "static-edge", title: "Static Site + Edge Logic", subtitle: "Marketing sites, blogs, docs with dynamic features",
    primitives: [
      { id: "workers", label: "Workers", role: "Serves static assets AND handles dynamic edge logic — A/B testing, geo-routing, auth checks.", x: 50, y: 12 },
      { id: "assets", label: "Static Assets", role: "HTML, CSS, JS, images — served from the nearest edge location. Formerly the Pages product, now unified into Workers.", x: 50, y: 40 },
      { id: "kv", label: "KV", role: "Feature flags, CMS content cache, configuration — reads are global and fast.", x: 22, y: 68 },
      { id: "d1", label: "D1", role: "Form submissions, analytics events, comment systems.", x: 78, y: 68 },
    ],
    flows: [
      { from: "workers", to: "assets", label: "Serve static files", ox: -72 },
      { from: "workers", to: "kv", label: "Dynamic config", ox: -72 },
      { from: "workers", to: "d1", label: "User-generated data", ox: 72 },
    ],
    insight: "This is where the Pages to Workers migration confusion lives. The answer is now clear: Workers serves everything. Static assets are just one binding. No need to choose between Pages and Workers anymore.",
  },
  {
    id: "ecommerce", title: "E-Commerce Storefront", subtitle: "Product pages, cart, payments, image optimization",
    primitives: [
      { id: "workers", label: "Workers", role: "Storefront rendering, cart logic, payment webhook handling, geo-pricing.", x: 50, y: 10 },
      { id: "d1", label: "D1", role: "Product catalog, inventory, orders, customer accounts.", x: 22, y: 38 },
      { id: "kv", label: "KV", role: "Product cache, session cart, pricing tiers by region — sub-ms reads at edge.", x: 78, y: 38 },
      { id: "r2", label: "R2", role: "Product images, media assets. Zero egress = no surprise bills on traffic spikes.", x: 22, y: 66 },
      { id: "queues", label: "Queues", role: "Order processing, inventory sync, email notifications — decoupled from the request path.", x: 78, y: 66 },
    ],
    flows: [
      { from: "workers", to: "d1", label: "Catalog & orders", ox: -70 },
      { from: "workers", to: "kv", label: "Cart & pricing", ox: 70 },
      { from: "workers", to: "r2", label: "Product images", ox: -70 },
      { from: "workers", to: "queues", label: "Order processing", ox: 70 },
    ],
    insight: "R2's zero egress pricing is the sleeper advantage here. For image-heavy storefronts, AWS S3 egress costs can dominate your bill. On Cloudflare, serving product images costs nothing beyond storage.",
  },
  {
    id: "background", title: "Background Job Pipeline", subtitle: "Data processing, scheduled tasks, webhook handlers",
    primitives: [
      { id: "workers", label: "Workers", role: "Entry point — receives webhooks, cron triggers, or API calls that kick off jobs.", x: 50, y: 8 },
      { id: "queues", label: "Queues", role: "Message broker — decouples job submission from processing. Handles retries and backpressure.", x: 50, y: 34 },
      { id: "workflows", label: "Workflows", role: "Durable execution for multi-step jobs — survives failures, supports long-running processes.", x: 50, y: 58 },
      { id: "r2", label: "R2", role: "Input/output file storage for batch processing jobs.", x: 22, y: 82 },
      { id: "d1", label: "D1", role: "Job status tracking, processing results, audit logs.", x: 78, y: 82 },
    ],
    flows: [
      { from: "workers", to: "queues", label: "Enqueue job", ox: -70 },
      { from: "queues", to: "workflows", label: "Process steps", ox: -70 },
      { from: "workflows", to: "r2", label: "Read/write files", ox: -70 },
      { from: "workflows", to: "d1", label: "Track status", ox: 70 },
    ],
    insight: "Workflows (GA in 2025) is the missing piece that makes Cloudflare viable for serious backend processing. It provides durable execution — if a step fails mid-process, it picks up where it left off instead of restarting.",
  },
];

const SEGMENTS = [
  { id: "power", label: "Power Users", desc: "Already on Cloudflare. Understand edge architecture. Compose primitives confidently.", need: "More primitives, more control. The lumber yard serves them well.", served: true },
  { id: "adjacent", label: "Adjacent Developers", desc: "Coming from AWS Lambda, Vercel, Netlify. Technically capable but unfamiliar with Cloudflare's specific primitives.", need: "Translation. 'You know Lambda? Workers is that, but global by default.'", served: false },
  { id: "newwave", label: "New-Wave Builders", desc: "Vibe coders, students, AI-first developers who've never managed infrastructure.", need: "Opinions. They don't know what Durable Objects are, and shouldn't have to learn before deploying.", served: false },
];

const NAV_ITEMS = [
  { id: "hook", label: "Problem" }, { id: "demo", label: "Demo" }, { id: "evidence", label: "Why Now" },
  { id: "behavioral", label: "Analysis" }, { id: "scope", label: "12 Weeks" }, { id: "about", label: "About" },
];

const F = { mono: "'JetBrains Mono', monospace", h: "'Space Grotesk', sans-serif", b: "'IBM Plex Sans', sans-serif" };
const C = { bg: "#0a0a0e", s: "rgba(255,255,255,0.03)", bd: "rgba(255,255,255,0.08)", t1: "#e8e8ec", t2: "#b8b8c0", t3: "#909098", a: "#f97316", ad: "rgba(249,115,22,0.15)", ab: "rgba(249,115,22,0.3)", g: "#22c55e", r: "#ef4444" };

function Nav({ active }) {
  return (
    <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", background: "rgba(10,10,14,0.85)", borderBottom: "1px solid " + C.bd, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", height: 56 }}>
      <span style={{ fontFamily: F.mono, fontSize: 13, color: C.a, fontWeight: 700, letterSpacing: 1 }}>CLOUDFLARE × STRATEGY</span>
      <div style={{ display: "flex", gap: 6 }}>
        {NAV_ITEMS.map(n => (
          <a key={n.id} href={"#" + n.id} style={{ padding: "6px 14px", borderRadius: 6, fontSize: 12, fontFamily: F.mono, color: active === n.id ? C.a : C.t3, background: active === n.id ? C.ad : "transparent", textDecoration: "none", transition: "all 0.2s", letterSpacing: 0.5 }}>{n.label}</a>
        ))}
      </div>
    </nav>
  );
}

function Arch({ uc, sel, onSel }) {
  const w = 600, h = 380;
  return (
    <svg viewBox={"0 0 " + w + " " + h} style={{ width: "100%", maxWidth: 600, height: "auto", display: "block", margin: "0 auto" }}>
      <defs><marker id="ah" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill={C.a} opacity="0.6" /></marker></defs>
      {uc.flows.map((fl, i) => {
        const fr = uc.primitives.find(p => p.id === fl.from);
        const to = uc.primitives.find(p => p.id === fl.to);
        if (!fr || !to) return null;
        const x1 = (fr.x/100)*w, y1 = (fr.y/100)*h + 18, x2 = (to.x/100)*w, y2 = (to.y/100)*h - 18;
        const mx = (x1+x2)/2 + (fl.ox||0), my = (y1+y2)/2;
        return (
          <g key={i} style={{ animation: "fadeIn 0.6s ease " + (0.3+i*0.1) + "s both" }}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.a} strokeWidth="1.5" opacity="0.35" markerEnd="url(#ah)" />
            <text x={mx} y={my-6} textAnchor="middle" fontSize="9" fill={C.t3} fontFamily={F.mono}>{fl.label}</text>
          </g>
        );
      })}
      {uc.primitives.map((p, i) => {
        const cx = (p.x/100)*w, cy = (p.y/100)*h, isSel = sel === p.id;
        return (
          <g key={p.id} onClick={() => onSel(p.id)} style={{ cursor: "pointer", animation: "fadeIn 0.5s ease " + (i*0.08) + "s both" }}>
            <rect x={cx-62} y={cy-17} width={124} height={34} rx={8} fill={isSel ? C.a : "rgba(249,115,22,0.1)"} stroke={isSel ? C.a : C.ab} strokeWidth={isSel ? 2 : 1} />
            <text x={cx} y={cy+5} textAnchor="middle" fontSize="12" fill={isSel ? "#0a0a0e" : C.t1} fontFamily={F.mono} fontWeight="600">{p.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Sec({ id, children, style = {} }) {
  return <section id={id} style={{ minHeight: "100vh", padding: "120px 40px 80px", maxWidth: 880, margin: "0 auto", ...style }}>{children}</section>;
}
function SL({ t }) { return <div style={{ fontFamily: F.mono, fontSize: 11, color: C.a, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16, fontWeight: 600 }}>{t}</div>; }
function H2({ children }) { return <h2 style={{ fontFamily: F.h, fontSize: 34, fontWeight: 700, color: C.t1, lineHeight: 1.25, margin: "0 0 24px" }}>{children}</h2>; }
function P({ children, style = {} }) { return <p style={{ fontFamily: F.b, fontSize: 16, color: C.t2, lineHeight: 1.75, margin: "0 0 20px", maxWidth: 700, ...style }}>{children}</p>; }
function CL({ children }) { return <div style={{ borderLeft: "3px solid " + C.a, padding: "16px 24px", background: "rgba(249,115,22,0.05)", borderRadius: "0 8px 8px 0", margin: "28px 0" }}><p style={{ fontFamily: F.b, fontSize: 16, color: C.t1, lineHeight: 1.75, margin: 0, fontWeight: 500 }}>{children}</p></div>; }

export default function App() {
  const [nav, setNav] = useState("hook");
  const [uc, setUc] = useState(null);
  const [sp, setSp] = useState(null);
  useEffect(() => {
    const obs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) setNav(e.target.id); }); }, { threshold: 0.3 });
    NAV_ITEMS.forEach(n => { const el = document.getElementById(n.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);
  const auc = USE_CASES.find(u => u.id === uc);
  const ap = auc?.primitives.find(p => p.id === sp);

  return (
    <div style={{ background: C.bg, minHeight: "100vh", color: C.t1, overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; scroll-padding-top: 64px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseGlow { 0%,100% { box-shadow: 0 0 0 0 rgba(249,115,22,0); } 50% { box-shadow: 0 0 20px 4px rgba(249,115,22,0.12); } }
      `}</style>

      <Nav active={nav} />

      {/* HOOK */}
      <Sec id="hook" style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <SL t="The Problem" />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
          {["Workers","Durable Objects","R2","D1","KV","Queues","Workflows","Containers","Browser Rendering","Pipelines","Workers AI","Vectorize","Email Service","Hyperdrive","VibeSDK"].map(p => (
            <span key={p} style={{ padding: "5px 12px", borderRadius: 6, fontSize: 12, fontFamily: F.mono, background: C.ad, color: C.a, border: "1px solid " + C.ab }}>{p}</span>
          ))}
        </div>
        <H2>Cloudflare's developer platform has 15+ primitives. <span style={{ color: C.t3 }}>Each one is excellent. Together, they're overwhelming.</span></H2>
        <P>The first question a new developer asks isn't "which primitive do I need?"</P>
        <p style={{ fontFamily: F.h, fontSize: 22, color: C.t1, fontWeight: 600, maxWidth: 600, lineHeight: 1.4, margin: "0 0 20px" }}>It's "I want to build X — where do I start?"</p>
        <CL>Cloudflare doesn't have a docs problem. It has an <strong style={{ color: C.a }}>opinionated defaults</strong> problem.</CL>
        <P style={{ marginTop: 12 }}>Think IKEA vs. a lumber yard. A lumber yard stocks every raw material a carpenter could want. But if you just need a bookshelf, you're standing in an aisle of planks with no idea where to start. IKEA says: "You want a bookshelf? Here's BILLY." Cloudflare currently organizes its templates by primitive and framework — not by what you're trying to build.</P>
      </Sec>

      {/* DEMO */}
      <Sec id="demo">
        <SL t="Interactive Demo" />
        <H2>What if project creation <span style={{ color: C.a }}>started here?</span></H2>
        <P style={{ marginBottom: 40 }}>Pick what you're building. See exactly which Cloudflare primitives you need and how they connect. Click any node to understand why it's there.</P>
        <div style={{ display: "grid", gridTemplateColumns: uc ? "1fr" : "repeat(3, 1fr)", gap: 12, marginBottom: 32 }}>
          {USE_CASES.map(u => {
            if (uc && uc !== u.id) return null;
            const act = uc === u.id;
            const Icon = Icons[u.id];
            return (
              <div key={u.id} onClick={() => { setUc(act ? null : u.id); setSp(null); }} style={{ padding: 20, borderRadius: 12, border: "1px solid " + (act ? C.a : C.bd), background: act ? "rgba(249,115,22,0.06)" : C.s, cursor: "pointer", transition: "all 0.2s", display: "flex", flexDirection: act ? "row" : "column", alignItems: act ? "center" : "flex-start", gap: act ? 16 : 12 }}>
                <Icon />
                <div>
                  <div style={{ fontFamily: F.h, fontSize: 16, fontWeight: 600, color: C.t1 }}>{u.title}</div>
                  <div style={{ fontFamily: F.b, fontSize: 13, color: C.t3, marginTop: 4 }}>{act ? "Click to go back" : u.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
        {auc && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            <div style={{ background: C.s, border: "1px solid " + C.bd, borderRadius: 16, padding: "32px 24px", marginBottom: 20 }}>
              <Arch uc={auc} sel={sp} onSel={id => setSp(sp === id ? null : id)} />
            </div>
            {ap && (
              <div style={{ padding: "16px 20px", background: "rgba(249,115,22,0.05)", border: "1px solid " + C.ab, borderRadius: 12, marginBottom: 20, animation: "fadeIn 0.3s ease" }}>
                <div style={{ fontFamily: F.mono, fontSize: 13, color: C.a, fontWeight: 600, marginBottom: 6 }}>{ap.label}</div>
                <div style={{ fontFamily: F.b, fontSize: 14, color: C.t2, lineHeight: 1.7 }}>{ap.role}</div>
              </div>
            )}
            <CL>{auc.insight}</CL>
            <div style={{ textAlign: "center", marginTop: 32 }}>
              <div style={{ display: "inline-block", padding: "14px 36px", borderRadius: 10, background: "linear-gradient(135deg, #f97316, #ea580c)", fontFamily: F.h, fontSize: 15, fontWeight: 600, color: "#fff", cursor: "default", animation: "pulseGlow 3s ease infinite" }}>Create This Project</div>
              <div style={{ fontFamily: F.mono, fontSize: 11, color: C.t3, marginTop: 10 }}>Concept — imagine this in your Cloudflare dashboard</div>
            </div>
          </div>
        )}
      </Sec>

      {/* WHY THIS WHY NOW */}
      <Sec id="evidence">
        <SL t="Why This, Why Now" />
        <H2>The strategic case</H2>
        <P style={{ marginBottom: 48 }}>This isn't just a UX improvement. It's a strategic bet grounded in industry dynamics, market timing, competitive positioning, and audience segmentation.</P>

        {/* Q1 */}
        <div style={{ marginBottom: 48 }}>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.a, letterSpacing: 1.5, marginBottom: 10, opacity: 0.8 }}>01 — WHY DEVELOPER PLATFORMS?</div>
          <h3 style={{ fontFamily: F.h, fontSize: 22, fontWeight: 600, color: C.t1, marginBottom: 14 }}>The market is consolidating around platforms, not point tools</h3>
          <P>Developer platforms exhibit strong network effects — more developers attract more integrations, templates, and community knowledge, which attracts more developers. They also carry high switching costs once adopted. Cloudflare's own data shows developer platform adoption is already their primary growth engine. The industry is attractive, and Cloudflare is well-positioned in it.</P>
        </div>

        {/* Q2 */}
        <div style={{ marginBottom: 48 }}>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.a, letterSpacing: 1.5, marginBottom: 10, opacity: 0.8 }}>02 — WHY NOW?</div>
          <h3 style={{ fontFamily: F.h, fontSize: 22, fontWeight: 600, color: C.t1, marginBottom: 20 }}>Three trends converging in 2025–26</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            {[
              { tag: "CONSUMER TREND", title: "The vibe coding wave", body: "AI-assisted development is bringing a new wave of builders who've never configured infrastructure. They think in use cases, not primitives." },
              { tag: "COMPANY SIGNAL", title: "Cloudflare is courting them", body: "VibeSDK launch, free student accounts (.edu), 1,111 interns in 2026 — Cloudflare is actively investing in less-technical, newer developers." },
              { tag: "MARKET PATTERN", title: "The AWS trap is repeating", body: "AWS's complexity spawned Vercel, Netlify, Railway. If Cloudflare doesn't ship its own opinion layer, someone else will build it on top of them." },
            ].map((t, i) => (
              <div key={i} style={{ padding: 20, borderRadius: 12, background: C.s, border: "1px solid " + C.bd }}>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: C.a, letterSpacing: 1, marginBottom: 10 }}>{t.tag}</div>
                <div style={{ fontFamily: F.h, fontSize: 15, fontWeight: 600, color: C.t1, marginBottom: 10 }}>{t.title}</div>
                <div style={{ fontFamily: F.b, fontSize: 13, color: C.t2, lineHeight: 1.65 }}>{t.body}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Q3 */}
        <div style={{ marginBottom: 48 }}>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.a, letterSpacing: 1.5, marginBottom: 10, opacity: 0.8 }}>03 — WHY CLOUDFLARE SPECIFICALLY?</div>
          <h3 style={{ fontFamily: F.h, fontSize: 22, fontWeight: 600, color: C.t1, marginBottom: 14 }}>Full-stack ownership is the value chain advantage</h3>
          <P>Vercel doesn't own compute — it runs on AWS. Netlify doesn't own storage. They can build opinion layers, but they're constrained by someone else's infrastructure economics.</P>
          <P>Cloudflare owns the network, the compute (Workers), the storage (R2, KV), the database (D1), and the AI inference layer (Workers AI). They can ship both the building blocks AND the assembled solutions — and price them without egress taxes or infrastructure markups. That's a right to win that no "layer on top" competitor can replicate.</P>
        </div>

        {/* Q4 */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.a, letterSpacing: 1.5, marginBottom: 10, opacity: 0.8 }}>04 — WHO IS THIS ACTUALLY FOR?</div>
          <h3 style={{ fontFamily: F.h, fontSize: 22, fontWeight: 600, color: C.t1, marginBottom: 14 }}>Not all developers are the same segment</h3>
          <P style={{ marginBottom: 24 }}>The use-case-first flow doesn't serve everyone equally — and it shouldn't. It targets the two segments Cloudflare is actively investing in acquiring.</P>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {SEGMENTS.map(s => (
              <div key={s.id} style={{ padding: "18px 20px", borderRadius: 12, background: C.s, border: "1px solid " + (s.served ? C.bd : C.ab), display: "grid", gridTemplateColumns: "120px 1fr", gap: 16, alignItems: "start" }}>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: s.served ? C.t3 : C.a, background: s.served ? "rgba(255,255,255,0.04)" : C.ad, padding: "5px 10px", borderRadius: 6, fontWeight: 600, letterSpacing: 0.5, textAlign: "center" }}>{s.served ? "ALREADY SERVED" : "TARGET"}</div>
                <div>
                  <div style={{ fontFamily: F.h, fontSize: 15, fontWeight: 600, color: C.t1, marginBottom: 6 }}>{s.label}</div>
                  <div style={{ fontFamily: F.b, fontSize: 13, color: C.t2, lineHeight: 1.6, marginBottom: 6 }}>{s.desc}</div>
                  <div style={{ fontFamily: F.b, fontSize: 13, color: s.served ? C.t3 : C.t1, fontStyle: "italic" }}>What they need: {s.need}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* BEHAVIORAL */}
      <Sec id="behavioral">
        <SL t="Behavioral Analysis" />
        <H2>Where the friction <span style={{ color: C.a }}>actually</span> sits</H2>
        <P style={{ marginBottom: 32 }}>Behavioral psychology offers a simple diagnostic: Behavior = Motivation x Ability x Trigger. If developers aren't adopting, which factor is the bottleneck?</P>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 48 }}>
          {[
            { f: "Motivation", s: "HIGH", sc: C.g, d: "Developers chose Cloudflare for a reason — performance, pricing, global-by-default. They're motivated. Not the bottleneck." },
            { f: "Trigger", s: "EXISTS", sc: C.g, d: "The trigger is already there: developer hits 'Create New Project.' But the current flow immediately asks them to choose a primitive — which is the wrong first question." },
            { f: "Ability", s: "BOTTLENECK", sc: C.r, d: "Not technical ability — mental model formation. 'Which of 15+ primitives do I need, and how do they compose together for my use case?' This is a cognitive load problem, not a skill problem." },
          ].map((it, i) => (
            <div key={i} style={{ padding: "18px 20px", borderRadius: 12, background: C.s, border: "1px solid " + (it.sc === C.r ? "rgba(239,68,68,0.25)" : C.bd), display: "grid", gridTemplateColumns: "100px 1fr", gap: 16, alignItems: "start" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontFamily: F.mono, fontSize: 14, fontWeight: 700, color: C.t1 }}>{it.f}</div>
                <div style={{ fontFamily: F.mono, fontSize: 10, fontWeight: 600, color: it.sc, marginTop: 4, letterSpacing: 1 }}>{it.s}</div>
              </div>
              <div style={{ fontFamily: F.b, fontSize: 14, color: C.t2, lineHeight: 1.7 }}>{it.d}</div>
            </div>
          ))}
        </div>

        <h3 style={{ fontFamily: F.h, fontSize: 20, fontWeight: 600, color: C.t1, marginBottom: 16 }}>The reinforcing loop — and the balancing loop threatening it</h3>
        <div style={{ padding: 28, borderRadius: 16, background: C.s, border: "1px solid " + C.bd, marginBottom: 20 }}>
          <svg viewBox="0 0 700 210" style={{ width: "100%", height: "auto", display: "block" }}>
            {[
              { l: ["More devs","adopt"], x: 70, y: 50 },
              { l: ["More edge","apps deployed"], x: 220, y: 50 },
              { l: ["Richer","network data"], x: 370, y: 50 },
              { l: ["Better security","+ routing + AI"], x: 520, y: 50 },
              { l: ["More enterprise","value"], x: 650, y: 50 },
            ].map((n, i) => (
              <g key={i}>
                <rect x={n.x-56} y={n.y-20} width={112} height={40} rx={8} fill="rgba(249,115,22,0.1)" stroke={C.ab} strokeWidth={1} />
                {n.l.map((ln, li) => <text key={li} x={n.x} y={n.y-3+li*14} textAnchor="middle" fontSize="10" fill={C.t1} fontFamily={F.mono}>{ln}</text>)}
              </g>
            ))}
            {[128,278,428,578].map((ax,i) => <polygon key={i} points={ax+",50 "+(ax+10)+",45 "+(ax+10)+",55"} fill={C.a} opacity={0.5} />)}
            <text x={350} y={16} textAnchor="middle" fontSize="10" fill={C.g} fontFamily={F.mono} fontWeight="600">REINFORCING LOOP</text>
            <path d="M 650 70 Q 650 120 350 120 Q 70 120 70 70" fill="none" stroke={C.g} strokeWidth={1} opacity={0.3} strokeDasharray="4,4" />
            <text x={350} y={116} textAnchor="middle" fontSize="9" fill={C.g} fontFamily={F.mono} opacity={0.6}>attracts next wave of developers</text>
            <path d="M 220 90 L 220 160" fill="none" stroke={C.r} strokeWidth={1} opacity={0.4} strokeDasharray="3,3" />
            <rect x={80} y={155} width={540} height={30} rx={6} fill="rgba(239,68,68,0.06)" stroke="rgba(239,68,68,0.15)" strokeWidth={1} />
            <text x={350} y={175} textAnchor="middle" fontSize="10" fill={C.r} fontFamily={F.mono} fontWeight="600">BALANCING LOOP: each new primitive raises cognitive load for new devs</text>
          </svg>
        </div>
        <CL>The intervention point is onboarding. Use-case-first defaults lower cognitive load without reducing platform power — unlocking the reinforcing loop for the next wave of developers.</CL>
      </Sec>

      {/* 12-WEEK SCOPE */}
      <Sec id="scope">
        <SL t="12-Week Intern Scope" />
        <H2>What I'd build</H2>
        <P style={{ marginBottom: 40 }}>Not the entire "solution templates" platform. One focused, shippable project: design and validate a use-case-first project creation flow for the Cloudflare dashboard.</P>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {[
            { p: "Weeks 1–3", t: "Discovery", items: ["Interview 15–20 developers (mix of Cloudflare-native, AWS/Vercel migrants, and vibe coders)","Map the top 5–7 'I want to build X' patterns and where developers get stuck","Audit current 'Create Project' flow and template organization"] },
            { p: "Weeks 4–6", t: "Design & Prototype", items: ["Design use-case-first creation flow for the dashboard","Map each use case to its primitive composition (validated by engineering)","Build interactive prototype for usability testing"] },
            { p: "Weeks 7–9", t: "Validate & Iterate", items: ["Usability test the prototype with 8–10 developers","Measure: time-to-first-deploy, primitive comprehension, confidence scores","Iterate on compositions and flow based on findings"] },
            { p: "Weeks 10–12", t: "Ship & Measure", items: ["Work with engineering to ship the flow (or a scoped beta)","Define success metrics: first-deploy completion rate, time-to-first-deploy, 30-day retention for new developers","Present findings and expansion roadmap to team"] },
          ].map((ph, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "160px 1fr", gap: 32, padding: "28px 0", borderBottom: i < 3 ? "1px solid " + C.bd : "none", alignItems: "start" }}>
              <div>
                <div style={{ fontFamily: F.mono, fontSize: 12, color: C.a, fontWeight: 600 }}>{ph.p}</div>
                <div style={{ fontFamily: F.h, fontSize: 17, fontWeight: 600, color: C.t1, marginTop: 4 }}>{ph.t}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {ph.items.map((it, j) => (
                  <div key={j} style={{ fontFamily: F.b, fontSize: 14, color: C.t2, lineHeight: 1.65, paddingLeft: 16, borderLeft: "2px solid rgba(249,115,22,0.25)" }}>{it}</div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40, padding: 24, borderRadius: 12, background: "rgba(249,115,22,0.04)", border: "1px solid " + C.ab }}>
          <div style={{ fontFamily: F.mono, fontSize: 11, color: C.a, letterSpacing: 1.5, marginBottom: 16, fontWeight: 600 }}>SUCCESS METRICS</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
            {[
              { m: "First-deploy completion rate", d: "Increase for new developers using use-case flow vs. current template picker" },
              { m: "Time-to-first-deploy", d: "Decrease measured from account creation to live Worker" },
              { m: "30-day developer retention", d: "Increase for cohort onboarded through use-case flow" },
            ].map((x, i) => (
              <div key={i}>
                <div style={{ fontFamily: F.h, fontSize: 14, fontWeight: 600, color: C.t1, marginBottom: 8 }}>{x.m}</div>
                <div style={{ fontFamily: F.b, fontSize: 13, color: C.t2, lineHeight: 1.6 }}>{x.d}</div>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      {/* ABOUT */}
      <Sec id="about" style={{ minHeight: "auto", paddingBottom: 120 }}>
        <SL t="About This Analysis" />
        <H2>Why I built this</H2>
        <P>I chose this format deliberately. Cloudflare hires PMs who empathize with developer workflows — so rather than describing a better developer experience, I wanted to demonstrate one.</P>
        <P>This artifact is itself a use-case-first experience: you pick what you're interested in, and the relevant information composes around your choice. The medium is the argument.</P>
        <div style={{ marginTop: 32, padding: 24, borderRadius: 12, background: C.s, border: "1px solid " + C.bd }}>
          <div style={{ fontFamily: F.h, fontSize: 18, fontWeight: 600, color: C.t1, marginBottom: 12 }}>Sidharth Sundaram</div>
          <P style={{ marginBottom: 12 }}>Product Manager with 4 years of experience in EdTech, currently pursuing a Master's in Engineering Management at Purdue University. Built products from 0 to 1, conducted 50+ user research sessions, and shipped features that grew revenue and engagement across B2B and B2C verticals.</P>
          <P style={{ marginBottom: 20 }}>This analysis uses behavioral psychology (B=MAT) and systems thinking frameworks to go beyond surface-level feature requests. The same approach led me to pivot my side project CreatorPrep after user testing revealed the real bottleneck wasn't where I expected — a pattern I see repeating in Cloudflare's developer onboarding.</P>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
            {[
              { label: "LinkedIn", href: "https://www.linkedin.com/in/sidharthsundaram/" },
              { label: "Portfolio", href: "https://sidharthsundaram.com/" },
              { label: "Email", href: "mailto:sundar84@purdue.edu" },
            ].map((lk, i) => (
              <a key={i} href={lk.href} target="_blank" rel="noopener noreferrer" style={{ fontFamily: F.mono, fontSize: 12, color: C.a, textDecoration: "none", padding: "8px 16px", borderRadius: 6, border: "1px solid " + C.ab, background: C.ad }}>{lk.label}</a>
            ))}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 12, color: C.a, opacity: 0.8 }}>Frameworks: B=MAT · Systems Thinking (CLD) · Developer Segmentation · Value Chain Analysis</div>
        </div>
      </Sec>
    </div>
  );
}

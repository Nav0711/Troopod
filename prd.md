# 📄 Product Requirements Document
## AI Ad-to-Personalized Landing Page — Agent Workflow

**Version:** 1.1  
**Stack:** Next.js + Gemini API (Free)  
**Deployment:** Vercel (Free)  
**Assignment:** AI Agent Builder Internship — Take-Home Task  
**Date:** April 2026

---

## 1. Executive Summary

### The Problem
Performance marketers run dozens of ad variants, all pointing to the same generic landing page. The message users see in the ad doesn't match what they land on — this "message mismatch" destroys conversion rates. Studies show landing page personalization improves conversions by **up to 202%**.

### The Solution
A lightweight AI agent workflow where a marketer inputs:
1. An **ad creative** (image upload or URL)
2. A **landing page URL**

And receives a **CRO-enhanced, personalized version** of that existing page — not a new page, but the original page with headlines, CTAs, offers, and messaging updated to match the ad creative.

### Why This Fits the JD
This project directly maps to the role's core responsibilities:
- **Agent workflow design** — multi-step planner → executor → verifier pipeline
- **Prompt engineering** — structured outputs, constrained generation, domain-specific instructions
- **Output quality ownership** — CRO principles baked into the agent's instructions
- **Debugging mindset** — edge cases, fallbacks, and failure handling are explicitly designed
- **Deployment** — live Vercel link, production-ready

### Assumptions Made
- "Personalized page" = existing page HTML modified in-place; not a new design
- The output is an in-browser HTML preview (we don't control the target domain's server)
- Gemini 1.5 Flash (free tier) is used for both vision and text tasks
- Ad creative input supports image file upload (JPG/PNG) and/or image URL
- The tool targets a non-technical marketer persona

---

## 2. Goals & Success Criteria

| Goal | Metric | Target |
|------|--------|--------|
| End-to-end workflow runs | Ad + URL → personalized page rendered | 100% |
| Visible personalization | Headline, CTA, offer visibly changed | ≥ 3 changes per run |
| Original layout preserved | Not a blank or completely new page | Always |
| Live link accessible | Vercel URL works, no setup needed | Shareable link |
| Acceptable speed | Input → output latency | < 30 seconds |
| Agent explains itself | Changes summary with CRO reasoning shown | Always |

---

## 3. User Persona

### Primary: The Performance Marketer
- Runs multiple ad campaigns pointing to the same landing page
- Wants message-matched pages but has no dev resources
- Non-technical: comfortable with Google Ads, Canva, HubSpot
- Success = higher ROAS, more conversions

### Secondary: The Internship Evaluator
- Wants to see: Does the workflow work? Is the output relevant? Is the code structured?
- Cares about: agent design thinking, prompt quality, system clarity

---

## 4. Agent Architecture

This is not a single LLM call. It is a **3-agent pipeline** — each agent has a clear scope, input, output, and guardrails. This design pattern directly reflects the JD's "planner → executor → verifier → memory" structure.

```
┌──────────────────────────────────────────────────────────────────┐
│                         USER INPUT                               │
│              Ad Creative (image) + Landing Page URL              │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                    AGENT 1: AD ANALYST                           │
│                    (Planner / Perceiver)                         │
│                                                                  │
│  Model: Gemini 1.5 Flash Vision                                  │
│  Input: Ad image (base64)                                        │
│  Task:  Extract structured signal from the ad                    │
│  Output: JSON — headline, offer, CTA, tone, colors, audience     │
│  Guardrail: Must return valid JSON. Retry once on failure.       │
└──────────────────────────┬───────────────────────────────────────┘
                           │ Structured JSON (ad_signal)
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                  AGENT 2: PAGE FETCHER                           │
│                    (Tool Use / Executor)                         │
│                                                                  │
│  Tool: server-side fetch + Cheerio HTML parser                   │
│  Input: Landing page URL                                         │
│  Task:  Fetch page HTML, extract key text nodes                  │
│         (h1, h2, p, buttons, CTAs, meta)                         │
│  Output: Cleaned HTML + extracted text map                       │
│  Guardrail: Timeout 10s. On block/failure → ask user for HTML.  │
└──────────────────────────┬───────────────────────────────────────┘
                           │ Cleaned HTML + text map
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│               AGENT 3: CRO PERSONALIZER                         │
│                  (Executor + Verifier)                           │
│                                                                  │
│  Model: Gemini 1.5 Flash (text)                                  │
│  Input: ad_signal JSON + cleaned page HTML                       │
│  Task:  Modify page HTML applying CRO principles + ad matching   │
│  Output: Modified HTML + structured change log                   │
│  Guardrail: Must preserve layout. Cannot add new sections.       │
│             Returns change log alongside HTML for verification.  │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                       OUTPUT TO USER                             │
│   - Changes summary with CRO reasoning                           │
│   - Side-by-side preview (Original | Personalized)              │
│   - Download personalized HTML                                   │
└──────────────────────────────────────────────────────────────────┘
```

---

## 5. Tech Stack

| Layer | Tool | Reason | Cost |
|-------|------|---------|------|
| Frontend + Backend | Next.js 14 (App Router) | Full-stack, API routes built-in, Vercel-native | Free |
| Styling | Tailwind CSS | Fast utility-first styling | Free |
| AI — Vision | Gemini 1.5 Flash (Vision) | Free tier, strong multimodal, fast | Free* |
| AI — Text | Gemini 1.5 Flash (Text) | Same API key, fast, large context window | Free* |
| Page Fetching | node-fetch + Cheerio | Server-side HTML scraping in Node | Free |
| Deployment | Vercel | 1-click deploy, HTTPS link, free tier | Free |
| Version Control | GitHub | Required for Vercel integration | Free |

> *Gemini 1.5 Flash: **15 RPM, 1 million tokens/day free** via Google AI Studio — more than enough for this assignment.

---

## 6. Detailed Feature Specification

---

### Feature 1 — Input UI

**What it does:** Collects ad creative and landing page URL from the user.

**UI Elements:**
- Drag-and-drop image upload zone (accepts JPG, PNG, WEBP, GIF < 5MB)
- OR paste an ad image URL as alternative
- Landing page URL text input with format validation
- "Personalize This Page" CTA button
- Real-time validation feedback (invalid URL format, missing input, etc.)

**Validations:**
- URL must be valid HTTP/HTTPS
- At least one image input must be provided
- File size < 5MB

---

### Feature 2 — Agent 1: Ad Analyst (Gemini Vision)

**What it does:** Reads the ad image and extracts structured marketing signals.

**Implementation:**

```typescript
// lib/analyzeAd.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function analyzeAd(imageBase64: string, mimeType: string) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
You are an expert digital marketing analyst.

Analyze this advertisement image and extract the following in JSON format:
{
  "headline": "main message or headline visible in the ad",
  "offer": "specific offer, discount, or value proposition (e.g. '50% off', 'Free trial')",
  "cta_text": "call-to-action button text if visible, else suggest one",
  "target_audience": "who this ad is targeting based on visuals and copy",
  "tone": "emotional tone — e.g. urgent, playful, luxurious, friendly, bold",
  "product_category": "what product/service is being advertised",
  "key_message": "one sentence summary of what the ad is trying to communicate",
  "colors": ["primary hex color if identifiable", "secondary hex color"]
}

Rules:
- Return ONLY valid JSON. No explanation. No markdown. No extra text.
- If a field is not visible/inferrable, make a reasonable assumption and note it in the value.
  `;

  const result = await model.generateContent([
    prompt,
    { inlineData: { data: imageBase64, mimeType } }
  ]);

  const raw = result.response.text().replace(/```json|```/g, "").trim();
  return JSON.parse(raw); // Caller handles parse errors
}
```

**Output Schema:**
```json
{
  "headline": "Save 50% on Your First Order",
  "offer": "50% off + free shipping",
  "cta_text": "Claim Your Discount",
  "target_audience": "Budget-conscious online shoppers aged 25-40",
  "tone": "urgent, friendly",
  "product_category": "E-commerce / Apparel",
  "key_message": "Limited-time discount offer for new customers",
  "colors": ["#FF4B4B", "#FFFFFF"]
}
```

**Guardrails:**
- If JSON parse fails → retry once with stricter prompt
- If retry fails → return a default fallback object with `"error": true`

---

### Feature 3 — Agent 2: Page Fetcher

**What it does:** Fetches and cleans the landing page HTML server-side.

**Implementation:**

```typescript
// lib/fetchPage.ts
import * as cheerio from "cheerio";

export async function fetchAndParsePage(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CROBot/1.0)"
      }
    });
    clearTimeout(timeout);

    const html = await res.text();
    const $ = cheerio.load(html);

    // Remove non-content elements
    $("script, style, noscript, iframe, svg").remove();

    // Extract key text nodes for context
    const textMap = {
      title: $("title").text(),
      metaDescription: $('meta[name="description"]').attr("content") || "",
      h1: $("h1").first().text(),
      h2s: $("h2").map((_, el) => $(el).text()).get().slice(0, 3),
      firstParagraph: $("p").first().text(),
      ctaTexts: $("button, a").map((_, el) => $(el).text().trim())
                  .get()
                  .filter(t => t.length > 2 && t.length < 60)
                  .slice(0, 5),
    };

    return {
      html: $.html(),          // Cleaned full HTML
      textMap,                 // Extracted signals
      success: true
    };
  } catch (err: any) {
    return {
      html: "",
      textMap: {},
      success: false,
      error: err.name === "AbortError" ? "timeout" : "fetch_failed"
    };
  }
}
```

**Error Handling:**
| Error | Cause | Response |
|-------|-------|----------|
| `timeout` | Site too slow / blocked | Show "Paste your page HTML manually" fallback textarea |
| `fetch_failed` | 403, DNS failure, CORS | Same fallback + error message to user |
| Empty HTML | JS-rendered SPA | Fallback textarea + suggestion to use static HTML |

---

### Feature 4 — Agent 3: CRO Personalizer (Gemini Text — Core Agent)

**What it does:** The heart of the system. Modifies the landing page HTML to match the ad creative.

**Prompt Design:**

```typescript
// lib/personalizePage.ts
export function buildPersonalizationPrompt(adSignal: any, pageHtml: string) {
  return `
You are a senior CRO (Conversion Rate Optimization) specialist and landing page expert.

## Ad Signal (what the user clicked on)
${JSON.stringify(adSignal, null, 2)}

## Landing Page HTML
\`\`\`html
${pageHtml.slice(0, 60000)}  // Token safety limit
\`\`\`

## Your Task
Modify the landing page HTML to create message match between the ad and the page.

### Required Changes (apply ALL of these):
1. UPDATE the <h1> to reflect the ad headline: "${adSignal.headline}"
2. ADD or UPDATE <h2> to reinforce the offer: "${adSignal.offer}"
3. UPDATE the primary CTA button text to: "${adSignal.cta_text}"
4. INSERT a visually prominent offer banner immediately after <body> tag:
   - Highlight the offer: "${adSignal.offer}"
   - Match the ad's tone: "${adSignal.tone}"
   - Use inline CSS only (no new class dependencies)
5. REWRITE the first <p> paragraph to speak directly to: "${adSignal.target_audience}"

### CRO Principles to Apply:
- MESSAGE MATCH: The page headline must echo the ad's headline (scent trail principle)
- SINGLE CTA FOCUS: If multiple CTAs exist, de-emphasize secondary ones
- URGENCY: If ad tone is urgent, add urgency language ("Today only", "Limited time")
- AUDIENCE ALIGNMENT: Opening copy must address the specific audience from the ad

### Hard Rules (NEVER violate):
- DO NOT remove any existing navigation, footer, images, or structural sections
- DO NOT add entirely new page sections that didn't exist
- DO NOT change the page's visual design or CSS classes
- DO NOT add external script or link tags
- PRESERVE all existing href links and form actions

## Output Format
Return a JSON object with exactly two keys:
{
  "modifiedHtml": "<complete modified HTML string>",
  "changeLog": [
    {"element": "H1", "original": "...", "updated": "...", "reason": "Message match with ad headline"},
    {"element": "CTA Button", "original": "...", "updated": "...", "reason": "CTA alignment"},
    ...
  ]
}

Return ONLY the JSON object. No explanation. No markdown fences.
  `;
}
```

**Why structured output with changeLog:**
- Enables the "Changes Summary" UI panel
- Acts as a built-in verifier — if the changeLog is empty, something went wrong
- Maps to the JD's "evaluation framework" thinking

**Guardrails:**
- HTML is truncated to 60,000 chars before sending (Gemini context safety)
- If JSON parse fails → fallback: inject a banner `<div>` via simple string manipulation without LLM
- Timeout: 25 seconds max

---

### Feature 5 — API Route

**Endpoint:** `POST /api/personalize`

**File:** `app/api/personalize/route.ts`

```typescript
export async function POST(req: Request) {
  const { landingPageUrl, adImageBase64, adImageMimeType, manualHtml } = await req.json();

  // Step 1: Agent 1 — Analyze Ad
  let adSignal;
  try {
    adSignal = await analyzeAd(adImageBase64, adImageMimeType);
  } catch (e) {
    return Response.json({ success: false, error: "Ad analysis failed. Please try a clearer image." });
  }

  // Step 2: Agent 2 — Fetch Page
  let pageData;
  if (manualHtml) {
    pageData = { html: manualHtml, textMap: {}, success: true };
  } else {
    pageData = await fetchAndParsePage(landingPageUrl);
    if (!pageData.success) {
      return Response.json({
        success: false,
        error: "Could not fetch the landing page.",
        requiresManualHtml: true  // Triggers fallback UI
      });
    }
  }

  // Step 3: Agent 3 — Personalize
  let result;
  try {
    result = await personalizePage(adSignal, pageData.html);
  } catch (e) {
    return Response.json({ success: false, error: "Personalization failed. Please retry." });
  }

  return Response.json({
    success: true,
    adSignal,
    originalHtml: pageData.html,
    modifiedHtml: result.modifiedHtml,
    changeLog: result.changeLog,
  });
}
```

---

### Feature 6 — Output Display UI

**What it shows:**

#### Panel A — Ad Signal Summary
What the AI extracted from the ad:
- Offer, Headline, CTA, Tone, Audience
- Displayed as a clean card, so user can verify the AI understood correctly

#### Panel B — Changes Made (CRO Reasoning)
A table/list of changes:
```
┌─────────────┬──────────────────────┬───────────────────────────┬──────────────────────────────┐
│ Element     │ Original             │ Updated                   │ CRO Reason                   │
├─────────────┼──────────────────────┼───────────────────────────┼──────────────────────────────┤
│ H1          │ "Welcome to our site"│ "Save 50% — Today Only"   │ Message match with ad        │
│ CTA Button  │ "Learn More"         │ "Claim Your Discount"     │ CTA alignment                │
│ Offer Banner│ (did not exist)      │ "50% off + Free Shipping" │ Offer visibility above fold  │
└─────────────┴──────────────────────┴───────────────────────────┴──────────────────────────────┘
```

#### Panel C — Side-by-Side Preview
- Left iframe: Original page (`src={landingPageUrl}`)
- Right iframe: Personalized page (`srcdoc={modifiedHtml}`)
- Note: Some sites block iframe embedding; show modified-only view as fallback

#### Panel D — Download
- "Download Personalized HTML" button → triggers browser file download

---

## 7. Project File Structure

```
ad-personalizer/
├── app/
│   ├── page.tsx                  # Landing / Input UI
│   ├── globals.css
│   ├── layout.tsx
│   └── api/
│       └── personalize/
│           └── route.ts          # Main API orchestrator
│
├── components/
│   ├── AdUploader.tsx            # Drag-drop + URL input
│   ├── UrlInput.tsx              # Landing page URL field
│   ├── LoadingSteps.tsx          # Step-by-step progress UI
│   ├── AdSignalCard.tsx          # Shows what AI extracted from ad
│   ├── ChangeLogTable.tsx        # CRO changes table
│   ├── PreviewPane.tsx           # Side-by-side iframes
│   └── DownloadButton.tsx        # HTML download trigger
│
├── lib/
│   ├── analyzeAd.ts              # Agent 1: Gemini Vision call
│   ├── fetchPage.ts              # Agent 2: Page fetch + Cheerio
│   └── personalizePage.ts        # Agent 3: CRO modification prompt
│
├── .env.local                    # GEMINI_API_KEY (never commit)
├── .env.example                  # Template for reviewers
├── package.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

---

## 8. Environment Setup

```bash
# .env.local
GEMINI_API_KEY=AIza...
```

**Getting a free Gemini API Key:**
1. Go to https://aistudio.google.com
2. Sign in with Google
3. Click "Get API Key" → Create API Key
4. Copy key into `.env.local`

**On Vercel:**
- Go to Project Settings → Environment Variables
- Add `GEMINI_API_KEY` with your key value

---

## 9. Development Phases

### Phase 1 — Setup & Deploy Shell (Day 1, ~2 hours)
- [ ] `npx create-next-app@latest ad-personalizer --typescript --tailwind`
- [ ] Install deps: `npm i @google/generative-ai cheerio`
- [ ] Build input UI (upload + URL field + button, no logic yet)
- [ ] Push to GitHub → Deploy to Vercel → **Get live URL on Day 1**

### Phase 2 — Build the 3 Agents (Day 2, ~5 hours)
- [ ] `lib/analyzeAd.ts` — Gemini Vision call, JSON output
- [ ] `lib/fetchPage.ts` — node-fetch + Cheerio, error handling
- [ ] `lib/personalizePage.ts` — CRO prompt, structured output
- [ ] `app/api/personalize/route.ts` — wire all 3 together
- [ ] Test with hardcoded inputs via Postman or curl

### Phase 3 — Output UI (Day 3, ~3 hours)
- [ ] `AdSignalCard.tsx` — show extracted ad data
- [ ] `ChangeLogTable.tsx` — show changes with CRO reasons
- [ ] `PreviewPane.tsx` — side-by-side iframes
- [ ] `DownloadButton.tsx` — download HTML file
- [ ] Connect input → API → output flow end-to-end

### Phase 4 — Polish & Edge Cases (Day 4, ~2 hours)
- [ ] Loading steps UI with per-agent progress messages
- [ ] Manual HTML paste fallback (for blocked URLs)
- [ ] Error messages for each failure mode
- [ ] Test with 3-5 real ad + URL combos
- [ ] Write README

---

## 10. Dependencies

```json
{
  "dependencies": {
    "next": "14.x",
    "react": "18.x",
    "react-dom": "18.x",
    "@google/generative-ai": "^0.21.0",
    "cheerio": "^1.0.0"
  },
  "devDependencies": {
    "typescript": "^5",
    "tailwindcss": "^3",
    "@types/node": "^20",
    "@types/react": "^18"
  }
}
```

Install with: `npm install @google/generative-ai cheerio`

---

## 11. Known Limitations & Mitigations

| Limitation | Impact | Mitigation |
|-----------|--------|------------|
| Cloudflare / JS-rendered pages block fetch | Page can't be scraped | "Paste HTML manually" fallback textarea in UI |
| Gemini free tier: 15 RPM limit | Queuing if multiple users test simultaneously | Fine for assignment; add retry + delay if needed |
| Large pages hit context limits | HTML gets truncated | Slice to 60K chars; strip scripts/styles first |
| Some iframes block embedding | Original preview fails | Show "View Original" link instead |
| Gemini returns malformed JSON | Parse error, no output | Retry once; then use string-replace fallback |
| Ad image URL may 403 on proxy | Image not analyzable | Proxy image via API route; convert to base64 |

---

## 12. Prompt Engineering Decisions

This section exists to show the evaluator your thinking — a key signal for the JD.

| Decision | Reasoning |
|----------|-----------|
| Ask Agent 1 for JSON only, no markdown | Prevents parse errors; forces structured output |
| Separate vision call from text modification | Better output quality than doing both in one call |
| Send `changeLog` alongside `modifiedHtml` | Acts as a verifier — empty log = something failed |
| Hard rules in Agent 3's prompt | Prevents hallucination of new sections or broken layouts |
| Truncate HTML to 60K chars | Avoids Gemini context overflow while keeping key content |
| Include CRO principles explicitly in prompt | Grounds the model in domain knowledge, improves relevance |
| Retry logic on JSON parse failure | Handles non-determinism in LLM outputs |

---

## 13. Evaluation Framework (Maps to JD)

The JD explicitly asks for metrics. Here's how this project defines success:

| Metric | How Measured |
|--------|-------------|
| **Output success rate** | % of runs that return valid modified HTML |
| **Change accuracy** | Does changeLog contain ≥ 3 entries? Does H1 match ad headline? |
| **Message match score** | Manual check: do ad keywords appear on personalized page? |
| **Latency** | Time from API call to response (log timestamps per agent) |
| **Fallback trigger rate** | How often does page fetch fail → manual HTML needed? |

For the assignment, these are manually verified. In production, you'd automate with an eval LLM pass.

---

## 14. README Template

```markdown
# AI Ad → Landing Page Personalizer

## What It Does
Input an ad creative + landing page URL.
Get back a CRO-enhanced, personalized version of that page matched to your ad.

## Live Demo
🔗 https://your-app.vercel.app

## How It Works (3-Agent Pipeline)
1. **Ad Analyst** (Gemini Vision) — Extracts headline, offer, CTA, tone from the ad image
2. **Page Fetcher** — Scrapes and cleans the landing page HTML
3. **CRO Personalizer** (Gemini Text) — Modifies page HTML applying CRO + message match principles

## Stack
- Next.js 14 + Tailwind CSS
- Google Gemini 1.5 Flash API (Vision + Text)
- Deployed on Vercel

## Local Setup
1. Clone the repo
2. `npm install`
3. Copy `.env.example` → `.env.local`
4. Add your Gemini API key (free at https://aistudio.google.com)
5. `npm run dev` → open http://localhost:3000

## Design Decisions & Assumptions
See PRD.md in repo root.
```

---

## 15. Out of Scope (MVP)

- User authentication
- Saving history of past personalizations
- A/B testing or conversion tracking
- Deploying personalized page to a live domain
- Multi-language support
- Shopify-specific integration (future scope, mentioned in JD)

---

## 16. Internship Evaluation Checklist

| What They'll Check | What to Show |
|-------------------|-------------|
| ✅ Live link works | Vercel URL, no login needed |
| ✅ Ad input works | Upload or URL both work |
| ✅ Page is fetched | URL is scraped, not manually entered |
| ✅ Output is personalized | Headline/CTA/offer reflects the ad |
| ✅ Original layout preserved | Not a new page — recognizably the same page |
| ✅ CRO reasoning shown | Changes table with "why" for each edit |
| ✅ Agent thinking visible | Ad Signal card shows what was extracted |
| ✅ Code is structured | 3 separate lib files for 3 agents |
| ✅ Edge cases handled | Blocked URL → fallback; parse error → retry |
| ✅ README is clear | Reviewer can run locally in < 5 min |

---

*Built for the AI Agent Builder Internship Assignment. Stack: Next.js + Gemini 1.5 Flash + Vercel. All tools free.*
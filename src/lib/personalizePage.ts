import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export function buildPersonalizationPrompt(adSignal: any, pageHtml: string) {
  return `
You are a senior CRO (Conversion Rate Optimization) specialist and landing page expert.

## Ad Signal (what the user clicked on)
${JSON.stringify(adSignal, null, 2)}

## Landing Page HTML
\`\`\`html
${pageHtml.slice(0, 60000)}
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
- If a DOM node doesn't need to change, leave it exactly as is.
- ENSURE you return the full, fully valid HTML structure without dropping characters.

## Output Format
Return a JSON object with exactly two keys:
{
  "modifiedHtml": "<complete modified HTML string>",
  "changeLog": [
    {"element": "H1", "original": "...", "updated": "...", "reason": "Message match with ad headline"},
    {"element": "CTA Button", "original": "...", "updated": "...", "reason": "CTA alignment"}
  ]
}

Return ONLY the JSON object. No explanation. No markdown fences.
  `;
}

export async function personalizePage(adSignal: any, pageHtml: string) {
  // Use -latest suffix to fix 404 errors
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });
  const prompt = buildPersonalizationPrompt(adSignal, pageHtml);

  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2, // Low temperature for deterministic CRO
        maxOutputTokens: 8192 // Ensures the HTML string doesn't get abruptly truncated!
      }
    });

    const raw = result.response.text().replace(/```json|```/g, "").trim();
    return JSON.parse(raw);
  } catch (err) {
    console.error("Personalization JSON parse failed, using fallback:", err);
    // Fallback: simple string manipulation to inject a banner
    const bannerHtml = `<div style="background-color: #ffeb3b; padding: 10px; text-align: center; font-weight: bold;">${adSignal.offer}</div>`;
    const modifiedHtml = pageHtml.replace(/<body[^>]*>/i, `$&${bannerHtml}`);
    return {
      modifiedHtml,
      changeLog: [
        {
          element: "Offer Banner",
          original: "N/A",
          updated: adSignal.offer,
          reason: "Fallback personalization - injected banner due to processing limit"
        }
      ]
    };
  }
}

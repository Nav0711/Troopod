import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function analyzeAd(imageBase64: string, mimeType: string) {
  // Updated model name to include "-latest" to fix 404 Not Found issues
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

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

  let lastError;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await model.generateContent([
        prompt,
        { inlineData: { data: imageBase64, mimeType } }
      ]);

      const raw = result.response.text().replace(/```json|```/g, "").trim();
      return JSON.parse(raw);
    } catch (err: any) {
      lastError = err;
      console.error(`Analyze Ad parse failed on attempt ${attempt}`);
    }
  }

  // Fallback if retry fails
  return {
    error: true,
    headline: "Default Headline",
    offer: "Special Offer",
    cta_text: "Learn More",
    target_audience: "General Audience",
    tone: "professional",
    product_category: "General",
    key_message: "High quality product.",
    colors: ["#000000", "#FFFFFF"]
  };
}

import { NextResponse } from 'next/server';
import { analyzeAd } from '@/lib/analyzeAd';
import { fetchAndParsePage } from '@/lib/fetchPage';
import { personalizePage } from '@/lib/personalizePage';

export async function POST(req: Request) {
  try {
    const { landingPageUrl, adImageBase64, adImageMimeType, manualHtml } = await req.json();

    // Step 1: Agent 1 — Analyze Ad
    let adSignal;
    try {
      adSignal = await analyzeAd(adImageBase64, adImageMimeType);
    } catch (e) {
      return NextResponse.json({ success: false, error: "Ad analysis failed. Please try a clearer image." }, { status: 400 });
    }

    // Step 2: Agent 2 — Fetch Page
    let pageData;
    if (manualHtml) {
      pageData = { html: manualHtml, textMap: {}, success: true };
    } else {
      pageData = await fetchAndParsePage(landingPageUrl);
      if (!pageData.success) {
        return NextResponse.json({
          success: false,
          error: "Could not fetch the landing page.",
          requiresManualHtml: true  // Triggers fallback UI
        }, { status: 400 });
      }
    }

    // Step 3: Agent 3 — Personalize
    let result;
    try {
      result = await personalizePage(adSignal, pageData.html);
      
      // If the LLM didn't return an empty changeLog but modifiedHtml is missing
      if (!result || !result.modifiedHtml) {
        throw new Error("Missing modifiedHtml in AI response");
      }
    } catch (e) {
      return NextResponse.json({ success: false, error: "Personalization failed. Please retry." }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      adSignal,
      originalHtml: pageData.html,
      modifiedHtml: result.modifiedHtml,
      changeLog: result.changeLog,
    });
  } catch (error: any) {
    console.error('Error in /api/personalize:', error);
    return NextResponse.json({ success: false, error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

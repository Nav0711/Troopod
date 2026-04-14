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

    if (!res.ok) {
      throw new Error(`fetch_failed: ${res.status}`);
    }

    const html = await res.text();
    if (!html || html.trim() === '') {
      throw new Error("fetch_failed: empty html");
    }

    const $ = cheerio.load(html);

    // Remove scripts and tracking, BUT KEEP <style> to preserve CSS visuals!
    $("script, noscript, iframe, svg").remove();

    // Check if the body is suspiciously empty (SPA like React/Vue)
    // If it's just a root div with no actual text, we can't scrape it client side.
    const bodyText = $("body").text().trim();
    if (bodyText.length < 50) {
      throw new Error("fetch_failed: spa_detected");
    }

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
      html: $.html(),
      textMap,
      success: true
    };
  } catch (err: any) {
    clearTimeout(timeout);
    return {
      html: "",
      textMap: {},
      success: false,
      error: err.name === "AbortError" ? "timeout" : "fetch_failed"
    };
  }
}

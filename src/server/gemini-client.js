import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Service to interface with Google Gemini API.
 */
export class GeminiService {
  constructor(apiKey) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    // As of March 2026, Gemini 2.5 Flash is the stable standard on the v1 endpoint.
    // Gemini 1.5 and 2.0 models have been shut down or deprecated.
    this.model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" }, { apiVersion: 'v1' });
    this.fallbackModel = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" }, { apiVersion: 'v1' });
  }

  async generatePresentationContent(prompt, templateSpec = '') {
    const fullPrompt = `
      You are a World-Class Executive Storyteller and Design Lead at a top-tier creative agency.
      Your mission: Transform the User Goal into a high-impact, visually stunning presentation.
      
      User Goal: ${prompt}
      Branding Context: ${templateSpec}
      
      GUIDELINES:
      1. TONE: Professional, futuristic, and punchy. Use power verbs.
      2. STRUCTURE: 5-8 slides. Logical flow: Hook -> Problem -> Solution -> Evidence -> CTA.
      3. VARIETY: Use ALL supported layouts. DO NOT repeat the same layout twice in a row.
      4. CONTENT: 'content' field MUST be an ARRAY of insightful strings (maximum 4 items per slide).
      5. FORMATTING: Use **bold markdown** for key metrics or critical emphasis within the strings.
      
      SUPPORTED LAYOUT TYPES:
      - 'intro': Large Title + compelling Subtitle. For opening only.
      - 'bullets': 3-4 deep insights that aren't just generic facts.
      - 'comparison': Contrast "Current Reality" vs "Visualize Future". Avoid clichés.
      - 'website': A mini-landing page preview. 'content' should be a single stringified JSON: {"html": "...", "css": "..."}. IMPORTANT: Do NOT include any markdown backticks (e.g. \`\`\`json) INSIDE the string itself.
      
      RETURN FORMAT (STRICT JSON):
      {
        "title": "Presentation Main Title",
        "slides": [
          {
            "title": "Slide Headline",
            "subtitle": "Insightful subtext",
            "content": ["insight 1", "insight 2"],
            "layoutType": "intro | bullets | comparison | quote | cta | website",
            "icon": "lucide icon name (zap, shield, activity, target, rocket, cpu)"
          }
        ]
      }
      
      Respond only with valid, raw JSON. Focus on "WOW" factor content.
    `;

    try {
      let result;
      try {
        result = await this.model.generateContent(fullPrompt);
      } catch (primaryError) {
        if (primaryError.message?.includes('503') || primaryError.message?.includes('high demand')) {
          console.warn("Primary model busy, falling back to Flash-Lite...");
          result = await this.fallbackModel.generateContent(fullPrompt);
        } else {
          throw primaryError;
        }
      }
      
      const responseText = result.response.text();
      const cleaned = responseText.replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error(`Failed to generate content: ${error.message}`);
    }
  }

  async generateDocumentContent(prompt, templateSpec = '') {
    const fullPrompt = `Generate a high-impact narrative based on: ${prompt}. Branding: ${templateSpec}`;
    try {
       let result;
       try {
         result = await this.model.generateContent(fullPrompt);
       } catch (e) {
         result = await this.fallbackModel.generateContent(fullPrompt);
       }
       return result.response.text();
    } catch (error) {
      console.error("Gemini Doc Error:", error);
      throw error;
    }
  }

  async generateWebPresentation(prompt, brandContext = '') {
    const fullPrompt = `
    You are a World-Class Interactive Designer and Web Narrative Architect.
    Your mission: Transform the user's goal into a premium, single-page interactive web experience — think Stripe, Linear, or Vercel landing pages.

    User Goal: ${prompt}
    Branding Context: ${brandContext}

    RULES:
    1. STRUCTURE: Generate exactly 5-7 sections. Narrative arc: Hook → Context → Key Insight → Evidence → Call to Action
    2. VARIETY: Use ALL four section types. NEVER repeat the same type consecutively.
    3. TONE: Minimalist, punchy. Power verbs. Zero corporate jargon. body = 1-2 sentences max.
    4. HERO: style must be "glassmorphism", "gradient", or "dark". Pick based on brand/mood.
    5. EFFECTS: scroll-reveal for content sections; float for quotes/hero; pulse for stats/CTA

    SECTION TYPE RULES:
    - "content-grid": Showcase 4 features/benefits. items = exactly 4 strings. Add "icon" field per item (Lucide icon name e.g. "Zap", "Shield", "Star", "Globe").
    - "feature-reveal": Step-by-step sequential reveal. items = 3-5 numbered insights. No chartData.
    - "interactive-chart": Data/metrics visualization. MUST include "chartData": { "labels": [...], "values": [...] }. items = 3 short insight bullets.
    - "visual-quote": Single full-width impactful statement. body = the quote text. No items, no chartData.

    RETURN FORMAT (strict JSON only — no markdown fences, no explanatory text):
    {
      "hero": {
        "title": "Max 8 words",
        "subtitle": "One compelling hook sentence",
        "style": "glassmorphism | gradient | dark"
      },
      "sections": [
        {
          "id": "section-1",
          "type": "content-grid | feature-reveal | interactive-chart | visual-quote",
          "headline": "Max 6 words",
          "body": "1-2 sentences",
          "items": ["item1", "item2"],
          "visualEffect": "scroll-reveal | float | pulse",
          "chartData": { "labels": ["A", "B", "C"], "values": [40, 75, 90] },
          "icon": "LucideIconName"
        }
      ],
      "conclusion": {
        "title": "Compelling CTA headline",
        "linkText": "Action text"
      }
    }

    Important: chartData is ONLY required for "interactive-chart" sections. Omit it for all other types.
  `;

    try {
      let result;
      try {
        result = await this.model.generateContent(fullPrompt);
      } catch (primaryError) {
        if (primaryError.message?.includes('503') || primaryError.message?.includes('high demand')) {
          console.warn("Primary model busy, falling back to Flash-Lite for Canvas...");
          result = await this.fallbackModel.generateContent(fullPrompt);
        } else {
          throw primaryError;
        }
      }
      const responseText = result.response.text();
      const cleaned = responseText.replace(/```json\n?|\n?```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Gemini Canvas Error:", error);
      throw new Error(`Canvas generation failed: ${error.message}`);
    }
  }
}

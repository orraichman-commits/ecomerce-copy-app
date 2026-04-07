# Ecommerce Copy Generator

AI-powered ecommerce copywriting tool that generates strategic Hebrew (and English) marketing copy based on LF8 psychology, avatar targeting, and marketing angles.

## What It Does

1. **Analyze your product** — paste a URL to auto-extract title, description, selling points, and real customer reviews. Optionally upload a product image for visual analysis.
2. **Define your audience** — add up to 3 customer avatars with pain points and motivations.
3. **Choose a marketing angle** — AI generates 4-5 angle options based on your product and audience, or enter your own.
4. **Configure tone & intensity** — direct, emotional, premium, UGC, or aggressive. Safe, balanced, or aggressive intensity.
5. **Generate full copy** — product page copy, 2 Meta ad variations, and 2 video scripts in Hebrew.
6. **Translate to English** — one-click cultural adaptation (not literal translation).
7. **Save & revisit** — projects are saved locally in the browser.

## AI Providers

Supports both:
- **OpenAI** (`gpt-4o`) — requires an `sk-...` API key
- **Anthropic** (`claude-opus-4-6`) — requires an `sk-ant-...` API key

Your API key is stored only in your browser's localStorage and is never sent to any external server other than the provider you choose.

## Generated Outputs

| Section | What you get |
|---|---|
| Product Page | Headline, subheadline, short description, 5 bullet points, full sales section, CTA |
| Ads | 2 Meta ads — each with headline, primary text, CTA, shorter version, performance headline, broad audience version |
| Video Scripts | 2 scripts — hook, problem, solution, CTA, short TikTok hook, VO timing structure |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

```
app/
  page.tsx                  # Main wizard UI (steps 1-4 → generating → output)
  api/
    extract-url/route.ts    # Cheerio-based HTML scraper for product data
    analyze-image/route.ts  # Vision API call (OpenAI or Anthropic)
    generate/route.ts       # All AI generation calls (strategy, angles, copy, translation)
    validate-key/route.ts   # API key validation

components/
  steps/
    Step1ProductInput.tsx   # Product name, URL extraction, image upload
    Step2Avatars.tsx        # Avatar builder (up to 3)
    Step3Angles.tsx         # Marketing angle selection
    Step4to6Config.tsx      # Tone, intensity, things to avoid
  output/
    CopyOutput.tsx          # Tabbed output viewer with copy buttons
  IntelligenceSummary.tsx   # Product intelligence card (confidence, LF8 driver, etc.)
  ProjectHistory.tsx        # Saved projects list
  ApiKeyConfig.tsx          # API provider connection

lib/
  prompts.ts    # All AI prompt builders
  store.ts      # Zustand store (persisted to localStorage)
  i18n.ts       # Hebrew/English UI translations
```

## Key Design Decisions

- **No backend storage** — all state persists in `localStorage` via Zustand persist. No database, no auth.
- **LF8 framework** — the 8 Life Force drivers (survival, security, social approval, etc.) anchor the strategy layer.
- **Prompts in Hebrew** — all copy generation prompts are written in Hebrew; translation is a separate step.
- **jsonrepair** — all AI responses go through `jsonrepair` as a fallback for malformed JSON before failing.

## URL Extraction Limitations

Many major ecommerce platforms (Amazon, Shopify stores, etc.) block server-side scrapers via anti-bot protections. When this happens, the extractor returns a clear `blockedReason` message. You can still generate high-quality copy using only the product name, image, and avatars.

## Build

```bash
npm run build
npm start
```

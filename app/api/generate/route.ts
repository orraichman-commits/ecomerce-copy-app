import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { jsonrepair } from 'jsonrepair';
import { buildStrategyPrompt, buildAnglePrompt, buildCopyPrompt, buildTranslationPrompt } from '@/lib/prompts';
import { Avatar, MarketingAngle, Tone, Intensity, ExtractedProductData, ImageAnalysis } from '@/types';

const ANTHROPIC_SYSTEM = 'You are an expert ecommerce marketing strategist and copywriter. Always respond with valid JSON only — no markdown fences, no explanation outside the JSON structure.';

async function callAI(provider: string, apiKey: string, prompt: string, maxTokens = 2000): Promise<string> {
  if (provider === 'openai') {
    const client = new OpenAI({ apiKey });
    const response = await client.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    });
    return response.choices[0]?.message?.content || '{}';
  }
  if (provider === 'anthropic') {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: maxTokens,
      system: ANTHROPIC_SYSTEM,
      messages: [{ role: 'user', content: prompt }],
    });
    const content = response.content[0];
    if (content.type !== 'text') throw new Error('Unexpected response type from Anthropic');
    return content.text;
  }
  throw new Error('Unknown provider');
}

function parseJSON(text: string): unknown {
  const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: attempt automatic repair for unescaped quotes, newlines, etc.
    const repaired = jsonrepair(cleaned);
    return JSON.parse(repaired);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, apiKey, action, productName, brandName, avatars, primaryAvatarId, selectedAngle, tone, intensity, thingsToAvoid, intelligence, extracted, imageAnalysis, translateContent } = body as {
      provider: string; apiKey: string; action: string; productName: string; brandName?: string;
      avatars: Avatar[]; primaryAvatarId?: string; selectedAngle?: MarketingAngle;
      tone: Tone; intensity: Intensity; thingsToAvoid: string[];
      intelligence?: object; extracted?: ExtractedProductData; imageAnalysis?: ImageAnalysis; translateContent?: object;
    };

    if (!provider || !apiKey) return NextResponse.json({ error: 'Provider and API key required' }, { status: 400 });

    if (action === 'angles') {
      const prompt = buildAnglePrompt(productName, avatars, extracted, imageAnalysis);
      const raw = await callAI(provider, apiKey, prompt, 1500);
      const data = parseJSON(raw) as { angles: MarketingAngle[] };
      return NextResponse.json({ angles: data.angles });
    }

    if (action === 'strategy') {
      const prompt = buildStrategyPrompt(productName, avatars, selectedAngle, tone, intensity, thingsToAvoid, extracted, imageAnalysis, brandName);
      const raw = await callAI(provider, apiKey, prompt, 1500);
      const data = parseJSON(raw);
      return NextResponse.json({ intelligence: data });
    }

    if (action === 'productPage') {
      const prompt = buildCopyPrompt(productName, avatars, primaryAvatarId, selectedAngle, tone, intensity, thingsToAvoid, intelligence || {}, 'productPage', extracted, imageAnalysis, brandName);
      const raw = await callAI(provider, apiKey, prompt, 8192);
      const data = parseJSON(raw);
      return NextResponse.json({ productPageCopy: data });
    }

    if (action === 'ads') {
      const prompt = buildCopyPrompt(productName, avatars, primaryAvatarId, selectedAngle, tone, intensity, thingsToAvoid, intelligence || {}, 'ads', extracted, imageAnalysis, brandName);
      const raw = await callAI(provider, apiKey, prompt, 8192);
      const data = parseJSON(raw) as { ads: unknown[] };
      return NextResponse.json({ adCopies: data.ads });
    }

    if (action === 'video') {
      const prompt = buildCopyPrompt(productName, avatars, primaryAvatarId, selectedAngle, tone, intensity, thingsToAvoid, intelligence || {}, 'video', extracted, imageAnalysis, brandName);
      const raw = await callAI(provider, apiKey, prompt, 8192);
      const data = parseJSON(raw) as { scripts: unknown[] };
      return NextResponse.json({ videoScripts: data.scripts });
    }

    if (action === 'translate') {
      const prompt = buildTranslationPrompt(translateContent as object);
      const raw = await callAI(provider, apiKey, prompt, 8192);
      const data = parseJSON(raw);
      return NextResponse.json({ translated: data });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: unknown) {
    const err = error as { message?: string; status?: number };
    if (err.status === 401) return NextResponse.json({ error: 'Invalid API key — please re-validate your key in settings.' }, { status: 401 });
    if (err.status === 429) return NextResponse.json({ error: 'Rate limit exceeded — please wait a moment and try again.' }, { status: 429 });
    if (err.status === 400) return NextResponse.json({ error: `Bad request: ${err.message || 'check your inputs'}` }, { status: 400 });
    return NextResponse.json({ error: err.message || 'Generation failed' }, { status: 500 });
  }
}

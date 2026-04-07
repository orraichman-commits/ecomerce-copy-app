import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: NextRequest) {
  try {
    const { provider, apiKey } = await req.json();
    if (!provider || !apiKey) {
      return NextResponse.json({ valid: false, error: 'Provider and API key are required' }, { status: 400 });
    }

    if (provider === 'openai') {
      try {
        const client = new OpenAI({ apiKey });
        await client.models.list();
        return NextResponse.json({ valid: true });
      } catch (error: unknown) {
        const err = error as { status?: number; message?: string };
        if (err.status === 401) return NextResponse.json({ valid: false, error: 'Invalid OpenAI API key. Check your key starts with "sk-" and is active in your OpenAI dashboard.' });
        if (err.status === 429) return NextResponse.json({ valid: false, error: 'OpenAI rate limit or quota exceeded. Check your billing.' });
        return NextResponse.json({ valid: false, error: `OpenAI error: ${err.message || 'Unknown'}` });
      }
    }

    if (provider === 'anthropic') {
      try {
        const client = new Anthropic({ apiKey });
        await client.messages.create({ model: 'claude-haiku-4-5-20251001', max_tokens: 10, messages: [{ role: 'user', content: 'hi' }] });
        return NextResponse.json({ valid: true });
      } catch (error: unknown) {
        const err = error as { status?: number; message?: string };
        if (err.status === 401) return NextResponse.json({ valid: false, error: 'Invalid Anthropic API key. Check your key starts with "sk-ant-" and is active in console.anthropic.com.' });
        if (err.status === 429) return NextResponse.json({ valid: false, error: 'Anthropic rate limit exceeded. Check your usage and billing.' });
        return NextResponse.json({ valid: false, error: `Anthropic error: ${err.message || 'Unknown'}` });
      }
    }

    return NextResponse.json({ valid: false, error: 'Unknown provider' }, { status: 400 });
  } catch {
    return NextResponse.json({ valid: false, error: 'Server error during validation' }, { status: 500 });
  }
}

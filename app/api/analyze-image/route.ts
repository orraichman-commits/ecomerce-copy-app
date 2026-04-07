import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: NextRequest) {
  try {
    const { provider, apiKey, imageBase64, imageMimeType, productName } = await req.json();
    if (!imageBase64 || !imageMimeType) return NextResponse.json({ success: false, error: 'Image data required' });

    const prompt = `אתה מנתח מוצרי איקומרס. נתח את תמונת המוצר "${productName || 'לא ידוע'}".
ענה ב-JSON בלבד:
{
  "description": "תיאור ויזואלי מלא של המוצר",
  "visualAttributes": ["מאפיין 1", "מאפיין 2", "מאפיין 3"]
}`;

    if (provider === 'openai') {
      const client = new OpenAI({ apiKey });
      const response = await client.chat.completions.create({
        model: 'gpt-4o',
        messages: [{
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: `data:${imageMimeType};base64,${imageBase64}`, detail: 'high' } },
            { type: 'text', text: prompt },
          ],
        }],
        max_tokens: 1500,
      });
      const content = response.choices[0]?.message?.content || '{}';
      const parsed = JSON.parse(content.replace(/```json\n?|\n?```/g, '').trim());
      return NextResponse.json({ success: true, ...parsed });
    }

    if (provider === 'anthropic') {
      const validMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!validMimeTypes.includes(imageMimeType)) {
        return NextResponse.json({ success: false, error: `Unsupported image type: ${imageMimeType}` });
      }
      const client = new Anthropic({ apiKey });
      const response = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 1500,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: imageMimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp', data: imageBase64 } },
            { type: 'text', text: prompt },
          ],
        }],
      });
      const content = response.content[0];
      if (content.type !== 'text') throw new Error('Unexpected response type');
      const parsed = JSON.parse(content.text.replace(/```json\n?|\n?```/g, '').trim());
      return NextResponse.json({ success: true, ...parsed });
    }

    return NextResponse.json({ success: false, error: 'Unknown provider' });
  } catch (error: unknown) {
    const err = error as { message?: string };
    return NextResponse.json({ success: false, error: `Image analysis failed: ${err.message || 'Unknown'}` });
  }
}

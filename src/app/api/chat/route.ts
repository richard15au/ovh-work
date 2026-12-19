import { streamText } from 'ai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAIModel } from '../../../lib/ai';

const messageSchema = z.discriminatedUnion('role', [
  z.object({ role: z.literal('system'), content: z.string().min(1) }),
  z.object({ role: z.literal('user'), content: z.string().min(1) }),
  z.object({ role: z.literal('assistant'), content: z.string().min(1) }),
]);

const chatRequestSchema = z.object({
  messages: z.array(messageSchema).min(1),
});

export async function POST(request: Request) {
  if (!process.env.AI_API_KEY) {
    return NextResponse.json({ error: 'AI is not configured' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid request body', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const result = streamText({
    model: getAIModel(),
    messages: parsed.data.messages,
  });

  return result.toTextStreamResponse();
}

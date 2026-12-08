import { addMessage, chatKey, clientLabel, linkTelegram, touchChat, validId, type ChatMessage } from '@/lib/chat';
import { redis, redisReady } from '@/lib/redis';
import { sendTelegram, telegramReady, tgEscape } from '@/lib/telegram';

const ready = () => telegramReady() && redisReady();
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** The visitor's conversation, from message number `after` onwards. */
export async function GET(request: Request) {
  if (!ready()) return Response.json({ error: 'Chat is not set up' }, { status: 503 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const after = Math.max(0, Number(searchParams.get('after')) || 0);
  if (!validId(id)) return Response.json({ error: 'Bad chat id' }, { status: 400 });
  const [rows] = await redis<string[]>(['LRANGE', chatKey(id), after, -1]);
  const messages = (rows ?? []).map((r) => JSON.parse(r) as ChatMessage);
  return Response.json({ messages }, { headers: { 'Cache-Control': 'no-store' } });
}

type Body = {
  id?: string;
  text?: string;
  role?: 'visitor' | 'bot';
  forward?: boolean;
  lead?: Record<string, string>;
  name?: string;
  lang?: string;
  page?: string;
};

/**
 * Saves a message. Visitor messages go to Ivan's Telegram unless they're answers in the
 * after-hours questions; those are sent together as one summary (`lead`) at the end.
 */
export async function POST(request: Request) {
  if (!ready()) return Response.json({ error: 'Chat is not set up' }, { status: 503 });
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  const { id } = body;
  if (!validId(id)) return Response.json({ error: 'Bad chat id' }, { status: 400 });

  // simple flood protection: at most 40 messages per chat per hour
  const hourKey = `rl:${id}:${Math.floor(Date.now() / 3_600_000)}`;
  const [count] = await redis<number>(['INCR', hourKey], ['EXPIRE', hourKey, 3600]);
  if (count > 40) return Response.json({ error: 'Too many messages, please try again later.' }, { status: 429 });

  const name = clean(body.name, 40) || (body.lead ? clean(body.lead.Name, 40) : '');
  if (name) await touchChat(id, name);
  const where = `${clean(body.lang, 5).toUpperCase() || 'EN'} · ${tgEscape(clean(body.page, 80) || '/')}`;

  if (body.lead) {
    const rows = Object.entries(body.lead)
      .slice(0, 8)
      .map(([k, v]) => `<b>${tgEscape(clean(k, 40))}:</b> ${tgEscape(clean(v, 600))}`);
    const who = await clientLabel(id);
    const sent = await sendTelegram(
      [`🌙 <b>After-hours lead</b> · ${tgEscape(who.title)}`, `${where} · ${tgEscape(who.tag)}`, '', ...rows].join(
        '\n',
      ),
    );
    if (sent) {
      await linkTelegram(sent.message_id, id);
      await touchChat(id);
    }
    return Response.json({ ok: true });
  }

  const text = clean(body.text, 1000);
  if (!text) return Response.json({ error: 'Empty message' }, { status: 422 });
  const role = body.role === 'bot' ? 'bot' : 'visitor';
  await addMessage(id, { role, text, at: Date.now() });

  if (role === 'visitor' && body.forward !== false) {
    const who = await clientLabel(id);
    const sent = await sendTelegram(
      [`<b>${tgEscape(who.title)}</b> · ${where} · ${tgEscape(who.tag)}`, '', tgEscape(text)].join('\n'),
    );
    if (!sent) return Response.json({ error: 'Could not reach Telegram' }, { status: 502 });
    await linkTelegram(sent.message_id, id);
    await touchChat(id);
  }
  return Response.json({ ok: true });
}

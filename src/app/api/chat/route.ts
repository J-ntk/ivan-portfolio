import {
  addMessage,
  chatKey,
  clientLabel,
  CREATED,
  LEADS,
  linkTelegram,
  statusKeyboard,
  touchChat,
  validId,
  type ChatMessage,
} from '@/lib/chat';
import { redis, redisReady } from '@/lib/redis';
import { sendTelegram, telegramReady, tgEscape } from '@/lib/telegram';

const ready = () => telegramReady() && redisReady();
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** The visitor's whole conversation (chats are short, and reloading it all means no reply is ever skipped). */
export async function GET(request: Request) {
  if (!ready()) return Response.json({ error: 'Chat is not set up' }, { status: 503 });
  const id = new URL(request.url).searchParams.get('id');
  if (!validId(id)) return Response.json({ error: 'Bad chat id' }, { status: 400 });
  const [rows] = await redis<string[]>(['LRANGE', chatKey(id), 0, -1]);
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
  const lang = clean(body.lang, 5).toLowerCase() || 'en';
  const page = clean(body.page, 80) || '/';
  const where = `${lang.toUpperCase()} · ${tgEscape(page)}`;

  if (body.lead) {
    const l = body.lead;
    await touchChat(id, {
      name,
      lang,
      page,
      contact: clean(l.Contact, 200),
      needs: clean(l.Needs, 200),
      budget: clean(l.Budget, 60),
      notes: clean(l.Notes, 600),
    });
    await redis(['ZADD', LEADS, Date.now(), id]);
    const rows = Object.entries(l)
      .slice(0, 8)
      .map(([k, v]) => `<b>${tgEscape(clean(k, 40))}:</b> ${tgEscape(clean(v, 600))}`);
    const who = await clientLabel(id);
    const sent = await sendTelegram(
      [`🌙 <b>After-hours lead</b> · ${tgEscape(who.title)}`, `${where} · ${tgEscape(who.tag)}`, '', ...rows].join('\n'),
      { reply_markup: statusKeyboard(id) },
    );
    if (sent) await linkTelegram(sent.message_id, id);
    return Response.json({ ok: true });
  }

  const text = clean(body.text, 1000);
  if (!text) return Response.json({ error: 'Empty message' }, { status: 422 });
  const role = body.role === 'bot' ? 'bot' : 'visitor';
  await addMessage(id, { role, text, at: Date.now() });
  if (role === 'bot') return Response.json({ ok: true });

  const forward = body.forward !== false;
  const [seenBefore] = await redis<string | null>(['ZSCORE', CREATED, id]);
  await touchChat(id, { name, lang, page, last: text.slice(0, 120), lastFrom: 'visitor' }, forward);
  if (!forward) return Response.json({ ok: true });

  const who = await clientLabel(id);
  const sent = await sendTelegram(
    [`<b>${tgEscape(who.title)}</b> · ${where} · ${tgEscape(who.tag)}`, '', tgEscape(text)].join('\n'),
    // a brand-new client gets the open/status buttons on their first message
    seenBefore ? {} : { reply_markup: statusKeyboard(id) },
  );
  if (!sent) return Response.json({ error: 'Could not reach Telegram' }, { status: 502 });
  await linkTelegram(sent.message_id, id);
  return Response.json({ ok: true });
}

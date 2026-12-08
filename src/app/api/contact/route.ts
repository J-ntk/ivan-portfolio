import { sendTelegram, telegramReady, tgEscape } from '@/lib/telegram';

type Body = {
  name?: string;
  email?: string;
  type?: string;
  budget?: string;
  message?: string;
  company?: string;
  elapsed?: number;
};

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  // spam traps: a hidden field real people never fill, and forms sent faster than a human can type
  if (clean(body.company, 200) || (typeof body.elapsed === 'number' && body.elapsed < 3000)) {
    return Response.json({ ok: true });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const type = clean(body.type, 60);
  const budget = clean(body.budget, 60);
  const message = clean(body.message, 3500);

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Please add your name, a valid email and a message.' }, { status: 422 });
  }

  if (!telegramReady()) {
    // the Telegram bot isn't set up yet: the form falls back to the visitor's email app
    return Response.json({ fallback: true }, { status: 503 });
  }

  const text = [
    '📩 <b>New project enquiry</b>',
    '',
    `<b>Name:</b> ${tgEscape(name)}`,
    `<b>Email:</b> ${tgEscape(email)}`,
    `<b>Needs:</b> ${tgEscape(type || 'Not given')}`,
    `<b>Budget:</b> ${tgEscape(budget || 'Not given')}`,
    '',
    tgEscape(message),
  ].join('\n');

  const sent = await sendTelegram(text);
  if (!sent) return Response.json({ fallback: true }, { status: 502 });
  return Response.json({ ok: true });
}

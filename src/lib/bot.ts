import {
  addMessage,
  chatKey,
  CLIENTS,
  CREATED,
  FOCUS,
  getMeta,
  KEEP,
  LAST_CHAT,
  labelFor,
  LEADS,
  linkTelegram,
  metaKey,
  OVERRIDE,
  STATUSES,
  statusKeyboard,
  tgKey,
  touchChat,
  inWorkingHours,
  type ChatMessage,
  type ClientMeta,
  type Status,
} from './chat';
import { redis } from './redis';
import { tgEscape } from './telegram';

/* The Telegram side of the website chat: commands, buttons and replies. Only Ivan's chat reaches this. */

const api = process.env.TELEGRAM_API_BASE ?? 'https://api.telegram.org';
const owner = () => (process.env.TELEGRAM_CHAT_ID ?? '').trim();

export async function tg<T = unknown>(method: string, body: Record<string, unknown>) {
  const res = await fetch(`${api}/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);
  const json = (await res?.json().catch(() => null)) as { ok?: boolean; result?: T } | null;
  return json?.ok ? (json.result as T) : null;
}

const say = (text: string, extra: Record<string, unknown> = {}) =>
  tg<{ message_id: number }>('sendMessage', {
    chat_id: owner(),
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra,
  });

/** The commands shown in the bot's menu button. */
export const COMMANDS = [
  { command: 'clients', description: 'Latest clients, tap one to open and reply' },
  { command: 'leads', description: 'After-hours leads with contact and budget' },
  { command: 'find', description: 'Find a client by name: /find maria' },
  { command: 'stats', description: 'Chats and leads in the last 7 days' },
  { command: 'away', description: 'Show the chat as away now' },
  { command: 'online', description: 'Show the chat as online now' },
  { command: 'auto', description: 'Back to working hours (12:00 to 00:00)' },
  { command: 'help', description: 'What this bot can do' },
];

const statusLabel = (s?: Status) => STATUSES.find((x) => x.key === s)?.label ?? STATUSES[0].label;
const ago = (ms: number) => {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 60) return `${Math.max(1, m)} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
};

async function metas(ids: string[]) {
  return Promise.all(ids.map(async (id) => ({ id, meta: await getMeta(id) })));
}

/** A client's card: who they are, status, lead details, with open and status buttons. */
function card(id: string, m: ClientMeta) {
  const who = labelFor(id, m.name);
  const lines = [
    `<b>${tgEscape(who.title)}</b> · ${(m.lang ?? 'en').toUpperCase()} · ${tgEscape(m.page ?? '/')} · ${tgEscape(who.tag)}`,
    `Status: ${statusLabel(m.status)}`,
  ];
  if (m.contact) lines.push(`Contact: ${tgEscape(m.contact)}`);
  if (m.needs) lines.push(`Needs: ${tgEscape(m.needs)}`);
  if (m.budget) lines.push(`Budget: ${tgEscape(m.budget)}`);
  if (m.notes && !/^(no|нет|όχι)$/i.test(m.notes)) lines.push(`Notes: ${tgEscape(m.notes)}`);
  if (m.last) lines.push(`Last: ${m.lastFrom === 'ivan' ? 'you: ' : ''}${tgEscape(m.last)}`);
  return lines.join('\n');
}

/** A list of clients as one message, one button per client to open them. */
async function sendList(title: string, ids: string[], empty: string, withScores?: Map<string, number>) {
  if (!ids.length) return say(empty);
  const rows = await metas(ids);
  const text = [
    `<b>${title}</b>`,
    '',
    ...rows.map(({ id, meta }) => {
      const who = labelFor(id, meta.name);
      const when = withScores?.get(id);
      const waiting = meta.lastFrom === 'visitor' ? ' ⏳' : '';
      return `${tgEscape(who.title)}${waiting} · ${(meta.lang ?? 'en').toUpperCase()} · ${statusLabel(meta.status)}${
        when ? ` · ${ago(when)}` : ''
      }\n<i>${tgEscape((meta.needs ? `${meta.needs}, ${meta.budget ?? ''}` : meta.last ?? '').slice(0, 80))}</i>`;
    }),
    '',
    '⏳ = waiting for your reply',
  ].join('\n');
  return say(text, {
    reply_markup: {
      inline_keyboard: rows.map(({ id, meta }) => [{ text: `📂 ${labelFor(id, meta.name).title}`, callback_data: `o:${id}` }]),
    },
  });
}

async function latest(key: string, n = 10) {
  const [flat] = await redis<string[]>(['ZRANGE', key, '+inf', '-inf', 'BYSCORE', 'REV', 'LIMIT', 0, n, 'WITHSCORES']);
  const ids: string[] = [];
  const scores = new Map<string, number>();
  for (let i = 0; i + 1 < (flat?.length ?? 0); i += 2) {
    ids.push(flat[i]);
    scores.set(flat[i], Number(flat[i + 1]));
  }
  return { ids, scores };
}

/** Opens a client: their card, the last messages, and makes your next plain message go to them. */
async function openClient(id: string) {
  const [m, [rows]] = await Promise.all([getMeta(id), redis<string[]>(['LRANGE', chatKey(id), -8, -1])]);
  const who = labelFor(id, m.name);
  const history = (rows ?? [])
    .map((r) => JSON.parse(r) as ChatMessage)
    .map((x) => `${x.role === 'visitor' ? '👤' : x.role === 'ivan' ? '🧑‍💻 You:' : '🤖'} ${tgEscape(x.text.slice(0, 300))}`);
  await redis(['SET', FOCUS, id, 'EX', 900]);
  const sent = await say(
    [card(id, m), '', '<b>Last messages</b>', ...(history.length ? history : ['(none yet)']), '', `✍️ Type now to answer ${tgEscape(who.title)}.`].join(
      '\n',
    ),
    { reply_markup: statusKeyboard(id, m.status) },
  );
  if (sent) await linkTelegram(sent.message_id, id);
}

async function stats() {
  const week = Date.now() - 7 * 864e5;
  const [created, leads] = await redis<string[]>(
    ['ZRANGE', CREATED, week, '+inf', 'BYSCORE'],
    ['ZRANGE', LEADS, week, '+inf', 'BYSCORE'],
  );
  const all = await metas(created ?? []);
  const by = (s: Status) => all.filter((x) => (x.meta.status ?? 'new') === s).length;
  const waiting = all.filter((x) => x.meta.lastFrom === 'visitor').length;
  const [override] = await redis<string | null>(['GET', OVERRIDE]);
  return say(
    [
      '<b>Last 7 days</b>',
      `New chats: ${all.length}`,
      `After-hours leads: ${leads?.length ?? 0}`,
      `Waiting for your reply: ${waiting}`,
      `🆕 ${by('new')} · 💬 ${by('talking')} · ✅ ${by('won')} · ❌ ${by('lost')}`,
      '',
      `Chat mode: ${override === 'away' ? '🌙 away (by hand)' : override === 'online' ? '🟢 online (by hand)' : `auto, now ${inWorkingHours() ? '🟢 online' : '🌙 away'}`}`,
    ].join('\n'),
  );
}

const HELP = [
  '<b>Your website chat</b>',
  'New messages from visitors arrive here.',
  '• Just type to answer the latest client (or the one you opened).',
  '• Swipe left on a message to answer that client.',
  '',
  ...COMMANDS.map((c) => `/${c.command} – ${c.description}`),
].join('\n');

/** Slash commands. Returns true when the text was a command. */
export async function command(text: string) {
  const [cmd, ...rest] = text.trim().split(/\s+/);
  const arg = rest.join(' ');
  switch (cmd.toLowerCase().replace(/@.*$/, '')) {
    case '/start':
    case '/help':
      await say(HELP);
      return true;
    case '/clients': {
      const { ids, scores } = await latest(CLIENTS);
      await sendList('Latest clients', ids, 'No website chats yet.', scores);
      return true;
    }
    case '/leads': {
      const { ids, scores } = await latest(LEADS);
      await sendList('After-hours leads', ids, 'No after-hours leads yet.', scores);
      return true;
    }
    case '/find': {
      if (!arg) {
        await say('Type a name after the command, for example: /find maria');
        return true;
      }
      const { ids } = await latest(CLIENTS, 200);
      const found = (await metas(ids))
        .filter(({ meta }) => (meta.name ?? '').toLowerCase().includes(arg.toLowerCase()))
        .slice(0, 10)
        .map((x) => x.id);
      await sendList(`Clients matching “${tgEscape(arg)}”`, found, `No client named “${tgEscape(arg)}”.`);
      return true;
    }
    case '/stats':
      await stats();
      return true;
    case '/away':
      await redis(['SET', OVERRIDE, 'away']);
      await say('🌙 The chat now shows you as away, and visitors get the quick questions. Use /auto to go back to working hours.');
      return true;
    case '/online':
      await redis(['SET', OVERRIDE, 'online']);
      await say('🟢 The chat now shows you as online. Use /auto to go back to working hours.');
      return true;
    case '/auto':
      await redis(['DEL', OVERRIDE]);
      await say(`⏰ Back to working hours (12:00 to 00:00). Right now: ${inWorkingHours() ? '🟢 online' : '🌙 away'}.`);
      return true;
  }
  if (cmd.startsWith('/')) {
    await say(`I don’t know ${tgEscape(cmd)}.\n\n${HELP}`);
    return true;
  }
  return false;
}

/** Button taps: open a client, or change their status. */
export async function callback(q: { id: string; data?: string; message?: { message_id: number } }) {
  const [kind, a, b] = (q.data ?? '').split(':');
  if (kind === 'o' && a) {
    await tg('answerCallbackQuery', { callback_query_id: q.id });
    await openClient(a);
    return;
  }
  if (kind === 's' && a && b && STATUSES.some((s) => s.key === a)) {
    await redis(['HSET', metaKey(b), 'status', a], ['EXPIRE', metaKey(b), KEEP]);
    const m = await getMeta(b);
    await tg('answerCallbackQuery', { callback_query_id: q.id, text: `${labelFor(b, m.name).name}: ${statusLabel(a as Status)}` });
    if (q.message) {
      await tg('editMessageReplyMarkup', {
        chat_id: owner(),
        message_id: q.message.message_id,
        reply_markup: statusKeyboard(b, a as Status),
      });
    }
    return;
  }
  await tg('answerCallbackQuery', { callback_query_id: q.id });
}

/** Ivan's answer: to the client he swiped on, else the one he opened, else whoever wrote last. */
export async function reply(msg: { message_id: number; text?: string; reply_to_message?: { message_id: number } }) {
  if (!msg.text) {
    await say('⚠️ Only text reaches the website chat.');
    return;
  }
  let chatId: string | null = null;
  if (msg.reply_to_message) {
    [chatId] = await redis<string | null>(['GET', tgKey(msg.reply_to_message.message_id)]);
    if (!chatId) {
      await say('⚠️ That message isn’t from a website chat (contact-form messages are answered by email).');
      return;
    }
  } else {
    const [focus, last] = await redis<string | null>(['GET', FOCUS], ['GET', LAST_CHAT]);
    chatId = focus ?? last;
    if (!chatId) {
      await say('No website chats yet. Visitor messages will appear here.');
      return;
    }
  }

  await addMessage(chatId, { role: 'ivan', text: msg.text.slice(0, 2000), at: Date.now() });
  await linkTelegram(msg.message_id, chatId); // replying to your own reply also works
  await touchChat(chatId, { last: msg.text.slice(0, 120), lastFrom: 'ivan' }, false);
  const [st] = await redis<string | null>(['HGET', metaKey(chatId), 'status']);
  const cmds: (string | number)[][] = [
    ['SET', FOCUS, chatId, 'EX', 900],
    ['GET', 'last:answered'],
    ['SET', 'last:answered', chatId, 'EX', KEEP],
  ];
  if (st === 'new') cmds.push(['HSET', metaKey(chatId), 'status', 'talking']); // first answer moves them to Talking
  const [, prev] = await redis<string | null>(...cmds);

  // say who it went to, only when that changes, so the chat stays quiet
  if (prev !== chatId) {
    const m = await getMeta(chatId);
    const who = labelFor(chatId, m.name);
    await say(`↪️ Sent to ${tgEscape(who.title)} ${tgEscape(who.tag)}`);
  }
}

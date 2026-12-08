import { createHash } from 'node:crypto';
import { redis } from './redis';

export type ChatRole = 'visitor' | 'ivan' | 'bot';
export type ChatMessage = { role: ChatRole; text: string; at: number };

export const KEEP = 60 * 60 * 24 * 30; // conversations are kept for 30 days
export const validId = (id: unknown): id is string => typeof id === 'string' && /^[a-z0-9]{24,40}$/.test(id);
export const shortCode = (id: string) => id.slice(0, 6).toUpperCase();
export const chatKey = (id: string) => `chat:${id}`;
export const tgKey = (messageId: number) => `tg:${messageId}`;

/** Working hours: every day 12:00 to 00:00, Bucharest time. */
export function inWorkingHours(now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Bucharest', hour: '2-digit', hourCycle: 'h23' }).format(now),
  );
  return hour >= 12;
}

export async function addMessage(id: string, msg: ChatMessage) {
  await redis(['RPUSH', chatKey(id), JSON.stringify(msg)], ['EXPIRE', chatKey(id), KEEP]);
}

/** Links a Telegram message to a chat, so replying to it in Telegram reaches that visitor. */
export async function linkTelegram(messageId: number, id: string) {
  await redis(['SET', tgKey(messageId), id, 'EX', KEEP]);
}

/** Secret Telegram sends with every webhook call, derived from the bot token so no extra setting is needed. */
export const webhookSecret = () =>
  createHash('sha256')
    .update(`webhook:${process.env.TELEGRAM_BOT_TOKEN ?? ''}`)
    .digest('hex')
    .slice(0, 48);

/* ---------- clients ---------- */

const DOTS = ['🟢', '🔵', '🟣', '🟠', '🔴', '🟡', '🟤'];
export const metaKey = (id: string) => `meta:${id}`;
export const LAST_CHAT = 'last:chat'; // the client who wrote most recently
export const FOCUS = 'focus:chat'; // the client Ivan opened or answered last (wins for 15 minutes)
export const CLIENTS = 'clients'; // sorted set: chat id -> last activity
export const CREATED = 'clients:created'; // sorted set: chat id -> first message
export const LEADS = 'leads'; // sorted set: chat id -> after-hours lead time
export const OVERRIDE = 'chat:override'; // 'away' | 'online', set by /away and /online

export type Status = 'new' | 'talking' | 'won' | 'lost';
export const STATUSES: { key: Status; label: string }[] = [
  { key: 'new', label: '🆕 New' },
  { key: 'talking', label: '💬 Talking' },
  { key: 'won', label: '✅ Won' },
  { key: 'lost', label: '❌ Lost' },
];

export type ClientMeta = {
  name?: string;
  lang?: string;
  page?: string;
  last?: string;
  lastFrom?: 'visitor' | 'ivan';
  status?: Status;
  contact?: string;
  needs?: string;
  budget?: string;
  notes?: string;
};

/** Online unless Ivan switched the chat by hand with /away or /online. */
export async function isOnline() {
  const [o] = await redis<string | null>(['GET', OVERRIDE]);
  return o === 'online' ? true : o === 'away' ? false : inWorkingHours();
}

/** Updates a client's record and their place in the "latest clients" list. */
export async function touchChat(id: string, fields: Partial<Record<keyof ClientMeta, string>> = {}, latest = true) {
  const now = Date.now();
  const pairs = Object.entries(fields).filter(([, v]) => v) as [string, string][];
  const cmds: (string | number)[][] = [
    ['ZADD', CLIENTS, now, id],
    ['ZADD', CREATED, 'NX', now, id],
    ['HSETNX', metaKey(id), 'status', 'new'],
    ['EXPIRE', metaKey(id), KEEP],
  ];
  if (pairs.length) cmds.unshift(['HSET', metaKey(id), ...pairs.flat()]);
  // a new visitor message takes over plain replies from a client opened earlier
  if (latest) cmds.push(['SET', LAST_CHAT, id, 'EX', KEEP], ['DEL', FOCUS]);
  // forget clients older than the chat history itself, so the free database stays small
  const old = now - KEEP * 1000;
  cmds.push(['ZREMRANGEBYSCORE', CLIENTS, 0, old], ['ZREMRANGEBYSCORE', CREATED, 0, old], ['ZREMRANGEBYSCORE', LEADS, 0, old]);
  await redis(...cmds);
}

export async function getMeta(id: string): Promise<ClientMeta> {
  const [flat] = await redis<string[]>(['HGETALL', metaKey(id)]);
  const out: Record<string, string> = {};
  for (let i = 0; i + 1 < (flat?.length ?? 0); i += 2) out[flat[i]] = flat[i + 1];
  return out as ClientMeta;
}

export const dotFor = (id: string) => DOTS[parseInt(id.slice(0, 6), 36) % DOTS.length];

/**
 * How a client appears in Telegram: a colour dot that stays the same for them, their name
 * (or "Visitor") and a tappable hashtag that lists all of their messages.
 */
export function labelFor(id: string, name?: string) {
  const code = shortCode(id).slice(0, 4);
  const shown = name || 'Visitor';
  const tagName = shown.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 24) || 'Visitor';
  return { dot: dotFor(id), name: shown, tag: `#${tagName}_${code}`, title: `${dotFor(id)} ${shown}` };
}

export async function clientLabel(id: string) {
  const [name] = await redis<string | null>(['HGET', metaKey(id), 'name']);
  return labelFor(id, name ?? undefined);
}

/** Buttons under a client's card: open their chat, or set their status. */
export const statusKeyboard = (id: string, current?: Status) => ({
  inline_keyboard: [
    [{ text: '📂 Open chat', callback_data: `o:${id}` }],
    STATUSES.map((st) => ({ text: st.key === current ? `• ${st.label} •` : st.label, callback_data: `s:${st.key}:${id}` })),
  ],
});

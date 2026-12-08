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
export function isOnline(now = new Date()) {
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

const DOTS = ['🟢', '🔵', '🟣', '🟠', '🔴', '🟡', '🟤'];
export const metaKey = (id: string) => `meta:${id}`;
export const LAST_CHAT = 'last:chat';

/** Saves the visitor's name (when they give it) and remembers this chat as the latest one. */
export async function touchChat(id: string, name?: string) {
  const cmds: (string | number)[][] = [
    ['SET', LAST_CHAT, id, 'EX', KEEP],
    ['EXPIRE', metaKey(id), KEEP],
  ];
  if (name) cmds.unshift(['HSET', metaKey(id), 'name', name]);
  await redis(...cmds);
}

/**
 * How a client appears in Telegram: a colour dot that stays the same for them, their name
 * (or "Visitor") and a tappable hashtag that lists all of their messages.
 */
export async function clientLabel(id: string) {
  const [name] = await redis<string | null>(['HGET', metaKey(id), 'name']);
  const code = shortCode(id).slice(0, 4);
  const dot = DOTS[parseInt(id.slice(0, 6), 36) % DOTS.length];
  const shown = name || 'Visitor';
  const tagName =
    shown
      .replace(/[^\p{L}\p{N}]+/gu, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24) || 'Visitor';
  return { dot, name: shown, tag: `#${tagName}_${code}`, title: `${dot} ${shown}` };
}

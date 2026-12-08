import { connection } from 'next/server';
import { redis, redisReady } from '@/lib/redis';

/**
 * Open /api/telegram/status to see if the chat is wired up: which settings are present
 * (never their values), whether the database answers, and what Telegram reports about
 * the webhook. Shows no secrets.
 */
export async function GET() {
  await connection(); // read the settings at request time, never at build time
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID ?? '';
  const out: Record<string, unknown> = {
    TELEGRAM_BOT_TOKEN: token ? 'set' : 'MISSING',
    TELEGRAM_CHAT_ID: chatId
      ? /^-?\d+$/.test(chatId.trim())
        ? 'set'
        : 'set, but it should be only digits'
      : 'MISSING',
    database: redisReady() ? 'set' : 'MISSING (Upstash keys)',
  };
  if (redisReady()) {
    try {
      await redis(['PING']);
      out.database = 'working';
    } catch (e) {
      out.database = `set, but not answering: ${(e as Error).message}`;
    }
  }
  if (token) {
    const base = process.env.TELEGRAM_API_BASE ?? 'https://api.telegram.org';
    const [me, hook] = await Promise.all([
      fetch(`${base}/bot${token}/getMe`)
        .then((r) => r.json())
        .catch(() => null),
      fetch(`${base}/bot${token}/getWebhookInfo`)
        .then((r) => r.json())
        .catch(() => null),
    ]);
    out.bot = me?.ok ? `@${me.result.username}` : `token rejected: ${me?.description ?? 'no answer'}`;
    if (hook?.ok) {
      const h = hook.result;
      out.webhook = h.url || 'NOT SET (open /api/telegram/setup)';
      out.waitingUpdates = h.pending_update_count;
      if (h.last_error_message) {
        out.lastError = `${h.last_error_message} (${new Date(h.last_error_date * 1000).toISOString()})`;
      }
    }
  }
  return Response.json(out, { headers: { 'Cache-Control': 'no-store' } });
}

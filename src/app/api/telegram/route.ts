import { callback, command, reply, tg } from '@/lib/bot';
import { webhookSecret } from '@/lib/chat';
import { redisReady } from '@/lib/redis';

type Update = {
  message?: {
    message_id: number;
    text?: string;
    chat: { id: number };
    reply_to_message?: { message_id: number };
  };
  callback_query?: { id: string; data?: string; from: { id: number }; message?: { message_id: number } };
};

const owner = () => String(process.env.TELEGRAM_CHAT_ID ?? '').trim();

/**
 * Telegram calls this for every message and button tap in the bot. Only Ivan's own chat
 * is listened to: commands (/clients, /leads...), status buttons, and replies to visitors.
 */
export async function POST(request: Request) {
  if (request.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret()) {
    return new Response('Forbidden', { status: 403 });
  }
  const update = (await request.json().catch(() => ({}))) as Update;

  const cq = update.callback_query;
  if (cq) {
    if (String(cq.from.id) === owner() && redisReady()) await callback(cq);
    else await tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'This bot is private.' });
    return Response.json({ ok: true });
  }

  const msg = update.message;
  if (!msg) return Response.json({ ok: true });

  // anyone else gets their chat ID, which also helps if TELEGRAM_CHAT_ID was set wrong
  if (String(msg.chat.id) !== owner()) {
    await tg('sendMessage', {
      chat_id: msg.chat.id,
      text: `This bot is private. Your chat ID is ${msg.chat.id}. If you own this website, put that number in TELEGRAM_CHAT_ID in Vercel and redeploy.`,
    });
    return Response.json({ ok: true });
  }
  if (!redisReady()) {
    await tg('sendMessage', {
      chat_id: owner(),
      text: '⚠️ Telegram is connected, but the chat database is missing. Add the Upstash keys in Vercel and redeploy.',
    });
    return Response.json({ ok: true });
  }

  if (msg.text && (await command(msg.text))) return Response.json({ ok: true });
  await reply(msg);
  return Response.json({ ok: true });
}

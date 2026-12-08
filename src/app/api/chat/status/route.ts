import { isOnline } from '@/lib/chat';
import { redisReady } from '@/lib/redis';
import { telegramReady } from '@/lib/telegram';

/** Whether the live chat is set up, and whether Ivan is within working hours right now. */
export async function GET() {
  return Response.json(
    { enabled: telegramReady() && redisReady(), online: isOnline() },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

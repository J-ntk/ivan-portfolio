import { connection } from 'next/server';
import { isOnline } from '@/lib/chat';
import { redisReady } from '@/lib/redis';
import { telegramReady } from '@/lib/telegram';

/** Whether the live chat is set up, and whether Ivan is within working hours right now. */
export async function GET() {
  await connection(); // read the settings at request time, never at build time
  return Response.json(
    { enabled: telegramReady() && redisReady(), online: await isOnline() },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

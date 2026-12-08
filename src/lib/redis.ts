/**
 * Minimal Upstash Redis client over its REST API (free tier, no SDK needed).
 * Reads the variables Upstash sets, or the KV_* names Vercel's Upstash integration uses.
 */
const url = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const redisReady = () => Boolean(url() && token());

type Cmd = (string | number)[];

export async function redis<T = unknown>(...cmds: Cmd[]): Promise<T[]> {
  const res = await fetch(`${url()}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  const rows = (await res.json()) as { result?: T; error?: string }[];
  return rows.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result as T;
  });
}

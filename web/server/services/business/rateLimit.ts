import { db } from "@/server/lib/db";
import { AppError } from "@/server/lib/errors";

const CLEANUP_AGE_MS = 24 * 60 * 60 * 1000;
const CLEANUP_CHANCE = 0.01;

function windowStartFor(windowSeconds: number): Date {
  const size = windowSeconds * 1000;
  return new Date(Math.floor(Date.now() / size) * size);
}

async function removeOldRows(): Promise<void> {
  if (Math.random() < CLEANUP_CHANCE) {
    await db.rateLimit.deleteMany({ where: { windowStart: { lt: new Date(Date.now() - CLEANUP_AGE_MS) } } });
  }
}

export async function hit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const windowStart = windowStartFor(windowSeconds);
  const row = await db.rateLimit.upsert({
    where: { key_windowStart: { key, windowStart } },
    create: { key, windowStart, count: 1 },
    update: { count: { increment: 1 } },
  });
  await removeOldRows();
  return row.count <= limit;
}

export async function isOverLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const row = await db.rateLimit.findUnique({
    where: { key_windowStart: { key, windowStart: windowStartFor(windowSeconds) } },
  });
  return row !== null && row.count >= limit;
}

export async function enforce(key: string, limit: number, windowSeconds: number): Promise<void> {
  if (!(await hit(key, limit, windowSeconds))) {
    throw new AppError(429, "too many attempts, try again later");
  }
}

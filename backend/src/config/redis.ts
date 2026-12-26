import Redis from 'ioredis';
import { env } from './env';

export const redis = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  username: env.REDIS_USER || undefined,
  password: env.REDIS_PASSWORD || undefined,
  lazyConnect: true,
  maxRetriesPerRequest: 2,
  retryStrategy: (times) => {
    if (times > 3) return null;
    return Math.min(times * 500, 2000);
  },
});

redis.on('error', (err) => {
  console.warn('⚠️ Redis error:', err.message);
});

export const connectRedis = async (): Promise<boolean> => {
  try {
    if (redis.status === 'wait') {
      await redis.connect();
    }
    const pong = await redis.ping();
    if (pong === 'PONG') {
      console.log('✅ Redis connected');
      return true;
    }
    return false;
  } catch (err) {
    console.warn(
      '⚠️ Redis connection failed:',
      err instanceof Error ? err.message : err
    );
    return false;
  }
};

export const disconnectRedis = async (): Promise<void> => {
  if (redis.status !== 'end') {
    await redis.quit().catch(() => undefined);
  }
};

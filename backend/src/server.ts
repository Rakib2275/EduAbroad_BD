import app from './app';
import { env } from './config/env';
import { prisma } from './config/db';
import { connectRedis, disconnectRedis } from './config/redis';
import { ensureSuperAdmin } from './utils/seedSuperAdmin';

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL database');
    await ensureSuperAdmin();
  } catch (err) {
    console.warn(
      'Could not connect to PostgreSQL on startup:',
      err instanceof Error ? err.message : err
    );
  }

  await connectRedis();

  const server = app.listen(env.PORT, () => {
    console.log(`EduAbroad BD Backend running on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await Promise.all([prisma.$disconnect(), disconnectRedis()]);
      console.log('Server closed, Prisma & Redis disconnected.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer();

import app from './app';
import { env } from './config/env';
import { prisma } from './config/db';

const startServer = async () => {
  try {
    // Verify DB connection on startup if DATABASE_URL is reachable
    await prisma.$connect();
    console.log('✅ Connected to PostgreSQL database');
  } catch (err) {
    console.warn(
      '⚠️ Could not connect to PostgreSQL on startup (ensure DATABASE_URL is configured and DB is running):',
      err instanceof Error ? err.message : err
    );
  }

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 EduAbroad BD Backend running on http://localhost:${env.PORT}`);
    console.log(`📚 Swagger Docs available at http://localhost:${env.PORT}/api/docs`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      console.log('👋 Server closed and Prisma disconnected.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer();

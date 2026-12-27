import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(6000),
  BACKEND_URL: z.string().url().default('http://localhost:6000'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .default('postgresql://postgres:password@localhost:5432/eduabroad_bd?schema=public'),

  JWT_ACCESS_SECRET: z.string().min(16).default('dev_access_secret_key_change_in_production'),
  JWT_REFRESH_SECRET: z.string().min(16).default('dev_refresh_secret_key_change_in_production'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('1d'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),

  CLOUDINARY_CLOUD_NAME: z.string().default(''),
  CLOUDINARY_API_KEY: z.string().default(''),
  CLOUDINARY_API_SECRET: z.string().default(''),

  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().default(''),
  SMTP_PASSWORD: z.string().default(''),
  EMAIL_SENDER: z.string().default('EduAbroad BD <noreply@eduabroadbd.com>'),

  GOOGLE_CLIENT_ID: z.string().default(''),
  GOOGLE_CLIENT_SECRET: z.string().default(''),

  REDIS_USER: z.string().default('default'),
  REDIS_PASSWORD: z.string().default(''),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().default(6379),

  AI_SERVICE_URL: z.string().url().default('http://localhost:8000'),
  AI_SERVICE_TIMEOUT_MS: z.coerce.number().default(30000),
  GEMINI_API_KEY: z.string().default(''),
  OPENAI_API_KEY: z.string().default(''),
  FRONTEND_URL: z.string().default('http://localhost:3000'),

  BKASH_BASE_URL: z.string().default('https://tokenized.sandbox.bka.sh/v1.2.0-beta'),
  BKASH_USERNAME: z.string().default(''),
  BKASH_PASSWORD: z.string().default(''),
  BKASH_APP_KEY: z.string().default(''),
  BKASH_APP_SECRET: z.string().default(''),
  BKASH_CALLBACK_URL: z.string().default('http://localhost:5000/api/v1'),

  SUPER_ADMIN_NAME: z.string().default('Super Admin 1'),
  SUPER_ADMIN_EMAIL: z.string().email().default('superadmin@gmail.com'),
  SUPER_ADMIN_PASSWORD: z.string().min(6).default('Admin@123456'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'EduAbroad BD API',
      version: '1.0.0',
      description:
        'Production REST API for EduAbroad BD — Study Abroad, University Eligibility, Verified Agency Comparison & Online Application Management Platform.',
      contact: {
        name: 'EduAbroad BD Engineering',
      },
    },
    servers: [
      {
        url: `${env.BACKEND_URL.replace(/\/$/, '')}/api/v1`,
        description: 'API Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/modules/**/*.routes.ts', './src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);

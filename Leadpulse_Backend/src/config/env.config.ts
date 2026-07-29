import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().transform(Number).default('3001'),
    API_PREFIX: z.string().default('/api/v1'),

    DATABASE_URL: z.string().url(),

    REDIS_HOST: z.string().default('localhost'),
    REDIS_PORT: z.string().transform(Number).default('6379'),
    REDIS_PASSWORD: z.string().optional(),

    OPENAI_API_KEY: z.string().optional().default('sk-test-key'),

    PROXY_LIST: z.string().optional().transform(val => val ? val.split(',') : []),

    RATE_LIMIT_TTL: z.string().transform(Number).default('60'),
    RATE_LIMIT_MAX: z.string().transform(Number).default('100'),

    JWT_SECRET: z.string().min(1).default('dev-secret-key-for-testing-only-change-in-production'),
    JWT_EXPIRES_IN: z.string().default('7d'),

    EMAIL_VERIFIER_API_KEY: z.string().optional(),

    RESEND_API_KEY: z.string().min(1),
    RESEND_FROM_EMAIL: z.string().email().default('onboarding@resend.dev'),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(): EnvConfig {
    try {
        return envSchema.parse(process.env);
    } catch (error) {
        if (error instanceof z.ZodError) {
            const missing = error.errors.map(e => e.path.join('.')).join(', ');
            throw new Error(`❌ Invalid environment variables: ${missing}`);
        }
        throw error;
    }
}

export const env = validateEnv();

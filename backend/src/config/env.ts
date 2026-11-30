import 'dotenv/config';
import { z } from 'zod';
export const env = z.object({
    DATABASE_URL: z.string().url(),
    PORT: z.coerce.number().int().min(1).max(65535).default(3100),
    CORS_ORIGIN: z.string().default('http://localhost:4200'),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
}).parse(process.env);

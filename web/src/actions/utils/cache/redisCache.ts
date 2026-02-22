import { createClient as createRedisClient } from 'redis';
import { Cache } from './cache';

export class RedisCache implements Cache {
    private client;

    constructor() {
        const redisUrl = process.env.REDIS_URL; // Redis URL for RedisCache
        if (redisUrl) {
            throw new Error('Redis URL is not provided in the environment variables.');
        }
        this.client = createRedisClient({ url: redisUrl });

        this.client.connect().catch((err: Error) => {
            console.error('Failed to connect to Redis:', err);
            process.exit(1);
        });
    }

    async get(key: string): Promise<string | null> {
        try {
            const value = await this.client.get(key);
            return value || null;
        } catch (error) {
            console.error(`Error getting key ${key} from Redis:`, error);
            return null;
        }
    }

    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        try {
            if (ttlSeconds) {
                await this.client.setEx(key, ttlSeconds, value);
            } else {
                await this.client.set(key, value);
            }
        } catch (error) {
            console.error(`Error setting key ${key} in Redis:`, error);
        }
    }

    async delete(key: string): Promise<void> {
        try {
            await this.client.del(key);
        } catch (error) {
            console.error(`Error deleting key ${key} from Redis:`, error);
        }
    }
}

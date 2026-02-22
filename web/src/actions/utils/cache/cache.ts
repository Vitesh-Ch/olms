import { NodeCacheWrapper } from "./nodeCache";
import { RedisCache } from "./redisCache";

interface Cache {
    get(key: string): Promise<string | null>;
    set(key: string, value: string, ttlSeconds?: number): Promise<void>;
    delete(key: string): Promise<void>;
    logAllCachedData?(): void;
}

const createCache = (type: 'redis' | 'memory'): Cache => {
    if (type === 'redis') {
        return new RedisCache();
    } else if (type === 'memory') {
        return NodeCacheWrapper.getInstance();
    }
    throw new Error(`Unsupported cache type: ${type}`);
};

export type { Cache };
export { createCache };

import NodeCache from 'node-cache';
import { Cache } from './cache';
import fs from 'fs/promises';
import path from 'path';

let cacheInstance: NodeCacheWrapper | null = null;

export class NodeCacheWrapper implements Cache {
    private cache: NodeCache;
    private cacheFile: string = path.join(process.cwd(), 'cache.json');

    private constructor() {
        this.cache = new NodeCache();
        this.loadCache().catch(err => console.error('[NodeCache] Failed to load cache:', err));
    }

    // Get or create the singleton instance
    static getInstance(): NodeCacheWrapper {
        if (!cacheInstance) {
            cacheInstance = new NodeCacheWrapper();
        } else {
            console.debug('[NodeCache] Reusing existing NodeCacheWrapper instance');
        }
        return cacheInstance;
    }

    private async saveCache(): Promise<void> {
        try {
            const keys = this.cache.keys();
            const data: Record<string, string> = {};
            for (const key of keys) {
                const value = this.cache.get<string>(key);
                if (value !== undefined) {
                    data[key] = value;
                }
            }
            await fs.writeFile(this.cacheFile, JSON.stringify(data), 'utf-8');
        } catch (error) {
            console.error('[NodeCache] Error saving cache:', error);
        }
    }

    private async loadCache(): Promise<void> {
        try {
            const data = await fs.readFile(this.cacheFile, 'utf-8');
            const cacheData: Record<string, string> = JSON.parse(data);
            for (const [key, value] of Object.entries(cacheData)) {
                this.cache.set(key, value, 600); // Reapply TTL
            }
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
                console.error('[NodeCache] Error loading cache:', error);
            }
        }
    }

    async get(key: string): Promise<string | null> {
        try {
            const value = this.cache.get<string>(key);
            if (value === undefined) {
                // console.debug(`[NodeCache] Miss for key: ${key}`);
                return null;
            }
            return value;
        } catch (error) {
            console.error(`[NodeCache] Error getting key ${key}:`, error);
            return null;
        }
    }

    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        try {
            const success = ttlSeconds !== undefined
                ? this.cache.set(key, value, ttlSeconds)
                : this.cache.set(key, value);
            if (!success) {
                console.warn(`[NodeCache] Failed to set key ${key}`);
            } else {
                await this.saveCache(); // Save cache after set
            }
        } catch (error) {
            console.error(`[NodeCache] Error setting key ${key}:`, error);
        }
    }

    async delete(key: string): Promise<void> {
        try {
            const deletedCount = this.cache.del(key);
            await this.saveCache(); // Save cache after delete
        } catch (error) {
            console.error(`[NodeCache] Error deleting key ${key}:`, error);
        }
    }

    // Standalone method to console log all cached data
    logAllCachedData(): void {
        try {
            const keys = this.cache.keys();
            if (keys.length === 0) {
                return;
            }
            const values = this.cache.mget<string>(keys);
        } catch (error) {
            console.error(`[NodeCache] Error logging cached data:`, error);
        }
    }
}
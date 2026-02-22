'use server'

import { JWTDecodedPayload } from "@/sharedinterfaces/auth/jwtDecodedPayload.interface";
import { preAuthorizeForDocUpload } from "../admin/authorizeAdmin";
import { createCache } from "../utils/cache/cache";
import { NodeCacheWrapper } from "../utils/cache/nodeCache";
import { jwtVerify } from 'jose';

const globalCache = globalThis as unknown as { cache?: Cache & NodeCacheWrapper };

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('JWT_SECRET is not defined in environment variables.');
}
const getCache = (): Cache & NodeCacheWrapper => {
  if (!globalCache.cache) {
    const cacheType = process.env.CACHE_TYPE || 'memory';
    globalCache.cache = createCache(cacheType as 'redis' | 'memory') as Cache & NodeCacheWrapper;
    console.debug('[Cache] Initialized global cache instance');
  } else {
    console.debug('[Cache] Reusing global cache instance');
  }
  return globalCache.cache;
};
const cache: Cache & NodeCacheWrapper = getCache();


export const logout = async (
  token: string
) => {
  await preAuthorizeForDocUpload(token);
  const encodedJwtSecret = new TextEncoder().encode(jwtSecret);
  const { payload } = await jwtVerify(token, encodedJwtSecret);
  const decoded = payload as unknown as JWTDecodedPayload;
  const defaultTtlSeconds = 1800; // 30 minutes
  await cache.set(token, decoded.userId, defaultTtlSeconds);
}
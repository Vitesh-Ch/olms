import jwt from 'jsonwebtoken';
import { jwtVerify } from 'jose';
import { JWTDecodedPayload } from '../../../../mobile/shared/interfaces/auth/jwtDecodedPayload.interface';
import { Designation, Privilege } from '@prisma/client';
import { NodeCacheWrapper } from '../utils/cache/nodeCache';
import { createCache } from '../utils/cache/cache';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
}

const globalCache = globalThis as unknown as { cache?: Cache & NodeCacheWrapper };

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
export const generateAccessToken = (userId: string, role: string): string => {
    return jwt.sign({ userId, role }, jwtSecret, { expiresIn: '30m' });
};

export const generateRefreshToken = (userId: string, role: string): string => {
    return jwt.sign({ userId, role }, jwtSecret, { expiresIn: '1d' });
};

export const generateAccessAndRefreshTokens = (
    userId: string,
    role: string,
    fullName: string,
    privileges?: Privilege[],
    username?: string,
    designation?: string[],
    lastLoginTime?: Date
) => {
    console.log('Generating tokens for userId:', userId, 'role:', role, 'username:', username, 'designations:', designation);
    const accessToken = generateAccessToken(userId, role);
    const refreshToken = generateRefreshToken(userId, role);
    return {
        userId,
        fullName,
        role,
        privileges,
        accessToken,
        refreshToken,
        username,
        designation,
        lastLoginTime,
    };
};

export const verifyJwt = async (token: string) => {
    if (await cache.get(token)) {
        throw new Error('Invalid or Expired token');
    }
    try {
        const encodedJwtSecret = new TextEncoder().encode(jwtSecret);
        const { payload } = await jwtVerify(token, encodedJwtSecret);
        const decoded = payload as unknown as JWTDecodedPayload;
        return decoded;
    } catch (error) {
        throw new Error(error instanceof Error ? error.message : 'Invalid or Expired token');
    }
};

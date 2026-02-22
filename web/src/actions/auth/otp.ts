'use server';

import { Cache, createCache } from '../utils/cache/cache';
import { initializeSmsGateway, SmsSender } from '../utils/sms/smsSender';
import { NodeCacheWrapper } from '../utils/cache/nodeCache';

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
const smsGateWayType = process.env.SMS_GATEWAY_TYPE || 'smsGateway';
const smsGateWay: SmsSender = initializeSmsGateway(smsGateWayType as 'smsGateway');

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_SECONDS = 600; // 10 minutes

interface AuthCache {
    otp: string;
    attempts: number;
    lockoutUntil?: number;
}

export const sendOtp = async (phoneNumber: string, name: string) => {
    const cacheKey = `auth:${phoneNumber}`;
    const cachedDataStr = await cache.get(cacheKey);
    let cachedData: AuthCache | null = cachedDataStr ? JSON.parse(cachedDataStr) : null;

    if (cachedData?.lockoutUntil && cachedData.lockoutUntil > Date.now()) {
        const remainingSeconds = Math.ceil((cachedData.lockoutUntil - Date.now()) / 1000);
        return {
            success: false, error: { message: `Too many attempts. Please try again in ${remainingSeconds} seconds.` }
        }
    }
    // throw new Error(`Too many attempts. Please try again in ${remainingSeconds} seconds.`);

    const otp = generateOtp();
    const authData: AuthCache = {
        otp,
        attempts: 0,
    };

    try {
        // Store auth data with 10-minute TTL
        await cache.set(cacheKey, JSON.stringify(authData), 600);
        await smsGateWay.sendOtp(phoneNumber, otp, name);
    } catch (error) {
        // Remove auth data from cache on failure
        await cache.delete(cacheKey);
        throw new Error(error instanceof Error ? error.message : 'Failed to send OTP. Please try again.');
    }
};

export const verifyOtp = async (phoneNumber: string, submittedOtp: string): Promise<boolean> => {
    const cacheKey = `auth:${phoneNumber}`;
    const cachedDataStr = await cache.get(cacheKey);
    let cachedData: AuthCache | null = cachedDataStr ? JSON.parse(cachedDataStr) : null;

    // Check if user is locked out
    if (cachedData?.lockoutUntil && cachedData.lockoutUntil > Date.now()) {
        const remainingSeconds = Math.ceil((cachedData.lockoutUntil - Date.now()) / 1000);
        throw new Error(`Too many attempts. Please try again in ${remainingSeconds} seconds.`);
    }

    if (!cachedData) {
        return false; // No OTP data exists
    }

    // Increment attempt count
    cachedData.attempts += 1;

    // Check if max attempts reached
    if (cachedData.attempts >= MAX_ATTEMPTS) {
        cachedData.lockoutUntil = Date.now() + LOCKOUT_DURATION_SECONDS * 1000;
        // Update cache with lockout and set TTL to lockout duration
        await cache.set(cacheKey, JSON.stringify(cachedData), LOCKOUT_DURATION_SECONDS);
        throw new Error(`Too many attempts. Please try again in ${LOCKOUT_DURATION_SECONDS} seconds.`);
    }

    // Update attempt count in cache
    await cache.set(cacheKey, JSON.stringify(cachedData), 600);

    if (cachedData.otp === submittedOtp) {
        // Successful verification, clean up cache
        await cache.delete(cacheKey);
        return true;
    } else {
        throw new Error('Invalid OTP. Please try again.');
    }

    return false;
};
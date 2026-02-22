import type { NextConfig } from 'next';
import dotenv from 'dotenv';

// Load environment variables based on APP_ENV
dotenv.config();

const appEnv = process.env.APP_ENV || 'development';

const nextConfig: NextConfig = {
    env: {
        APP_ENV: appEnv,
        JWT_SECRET: process.env.JWT_SECRET,
        TWILIO_ACCOUNT_SID: process.env.TWILIO_ACCOUNT_SID,
        TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN,
        TWILIO_SERVICE_SID: process.env.TWILIO_SERVICE_SID,
        TWILIO_NUMBER: process.env.TWILIO_NUMBER,
        REDIS_URL: process.env.REDIS_URL,
        NEXTAUTH_URL: process.env.NEXTAUTH_URL,
        NEXT_PUBLIC_BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
        BASE_URL: process.env.BASE_URL,
        BASE_URL_DEV: process.env.BASE_URL_DEV,
        NEXT_PUBLIC_MAPS_API_KEY: process.env.NEXT_PUBLIC_MAPS_API_KEY,
        AADHAAR_SECRET_KEY: process.env.AADHAAR_SECRET_KEY,
        NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
        RECAPTCHA_SECRET_KEY: process.env.RECAPTCHA_SECRET_KEY,
        AADHAAR_VERIFICATION_URL: process.env.AADHAAR_VERIFICATION_URL,
        CFMS_GATEWAY_URL: process.env.CFMS_GATEWAY_URL,
        SMS_REQUEST_URL: process.env.SMS_REQUEST_URL,
        SMS_REQUEST_URL_DLT: process.env.SMS_REQUEST_URL_DLT,
        ESP_URL: process.env.ESP_URL,
    },
    images: {
        dangerouslyAllowSVG: true, // Enable SVG support
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;", // Restrict scripts in SVGs
        remotePatterns: [
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '3000',
                pathname: '/api/files/**',
            },
            {
                protocol: 'http',
                hostname: '192.168.200.35',
                port: '3010',
                pathname: '/api/files/**',
            },
            {
                protocol: 'https',
                hostname: 'uat.olms.co.in',
                port: '443',
                pathname: '/api/files/**',
            },
            {
                protocol: 'https',
                hostname: 'olms.co.in',
                port: '443',
                pathname: '/api/files/**',
            },
        ],
    },
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'X-Frame-Options',
                        value: 'SAMEORIGIN',
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff',
                    },
                    {
                        key: 'X-XSS-Protection',
                        value: '1; mode=block',
                    },
                    {
                        key: 'Content-Security-Policy',
                        value:
                            "default-src 'self'; " +
                            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://maps.googleapis.com https://maps.gstatic.com https://apis.google.com; " +
                            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://www.gstatic.com; " +
                            "img-src 'self' data: blob: https://maps.gstatic.com https://maps.googleapis.com https://www.google.com https://www.gstatic.com https://*.googleapis.com; " +
                            "font-src 'self' https://fonts.gstatic.com; " +
                            "frame-src 'self' data: blob: https://www.google.com https://www.recaptcha.net; " +
                            "connect-src 'self' blob: https://maps.googleapis.com https://maps.gstatic.com https://www.google.com https://*.googleapis.com https://es-staging.cdac.in; " + // ✅ added blob:
                            "worker-src 'self' blob:; " +
                            "object-src 'none';",
                    },

                    {
                        key: 'Strict-Transport-Security',
                        value: 'max-age=63072000; includeSubDomains; preload',
                    },
                    {
                        key: 'Cache-Control',
                        value: 'no-cache, no-store, must-revalidate, max-age=0, s-maxage=0',
                    },
                    {
                        key: 'Expires',
                        value: '0',
                    },
                    {
                        key: 'Pragma',
                        value: 'no-cache',
                    },
                ],
            },
            {
                source: '/_next/static/(.*)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=31536000, immutable',
                    },
                ],
            },
            {
                source: '/api/(.*)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'no-cache, no-store, must-revalidate, max-age=0, s-maxage=0',
                    },
                    {
                        key: 'Expires',
                        value: '0',
                    },
                    {
                        key: 'Pragma',
                        value: 'no-cache',
                    },
                ],
            },
            {
                source: '/static/(.*)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=31536000, immutable',
                    },
                ],
            },
        ];
    },
    reactStrictMode: true,
    typescript: {
        ignoreBuildErrors: true,
    },
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb',
        },
    },
    output: 'standalone',
    webpack(config) {
        config.externals = [
            ...(Array.isArray(config.externals) ? config.externals : []),
            'canvas',
            'encoding',
            'svgdom',
            'usb',
            'utimes',
        ];

        return config;
    },
};

export default nextConfig;

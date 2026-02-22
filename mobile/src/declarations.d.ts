declare module '*.png' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}
declare module 'react-native-base64' {
  export function encode(input: string): string;
  export function decode(input: string): string;
}
declare module 'pako' {
  export function deflate(data: Uint8Array | string, options?: unknown): Uint8Array;
  export function inflate(data: Uint8Array, options?: unknown): Uint8Array;
}

declare module '@env' {
  export const BASE_URL: string;
  export const AADHAAR_SECRET_KEY: string;
  export const NEXT_PUBLIC_RECAPTCHA_SITE_KEY: string;
}


/**
 * Utility functions for encoding and decoding remarks
 * Used throughout the application to ensure remarks are stored securely
 */

/**
 * Encodes remarks using Base64 encoding
 * @param remarks - The plain text remarks to encode
 * @returns The Base64 encoded string
 */
export function encodeRemarks(remarks: string | null | undefined): string {
    if (!remarks || remarks.trim() === '') {
        return '';
    }
    
    try {
        // Use btoa for Base64 encoding
        // First encode to handle UTF-8 characters properly
        const utf8Encoded = encodeURIComponent(remarks);
        return btoa(utf8Encoded);
    } catch (error) {
        console.error('Error encoding remarks:', error);
        return remarks; // Return original if encoding fails
    }
}

/**
 * Decodes Base64 encoded remarks back to plain text
 * @param encodedRemarks - The Base64 encoded remarks string
 * @returns The decoded plain text string
 */
export function decodeRemarks(encodedRemarks: string | null | undefined): string {
    if (!encodedRemarks || encodedRemarks.trim() === '') {
        return '';
    }
    
    try {
        // Use atob for Base64 decoding
        const decoded = atob(encodedRemarks);
        
        // Validate that the decoded string contains only characters that could be produced by encodeURIComponent
        // encodeURIComponent produces standard ASCII characters (32-126).
        // If we see high-bit characters (>127) or non-printable control characters (<32), 
        // it means this was likely a false positive Base64 decode of a plain text string.
        const isValidUriEncoded = /^[\x20-\x7E]*$/.test(decoded);
        
        if (!isValidUriEncoded) {
            // Found binary/garbage characters - this wasn't encoded by our encodeRemarks function
            return encodedRemarks;
        }

        // Decode the UTF-8 characters
        return decodeURIComponent(decoded);
    } catch (error) {
        // console.error('Error decoding remarks:', error);
        // If decoding fails, it might not be encoded, return as is
        return encodedRemarks;
    }
}

/**
 * Safely encodes remarks, handling null/undefined values
 * @param remarks - The remarks to encode
 * @returns Encoded remarks or empty string
 */
export function safeEncodeRemarks(remarks: string | null | undefined): string {
    return encodeRemarks(remarks);
}

/**
 * Safely decodes remarks, handling null/undefined values
 * @param encodedRemarks - The encoded remarks to decode
 * @returns Decoded remarks or empty string
 */
export function safeDecodeRemarks(encodedRemarks: string | null | undefined): string {
    return decodeRemarks(encodedRemarks);
}

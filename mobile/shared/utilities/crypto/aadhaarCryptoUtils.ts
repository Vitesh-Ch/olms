// import CryptoJS from 'crypto-js';
// import { AADHAAR_SECRET_KEY } from '@env';

// // Validate and parse the encryption key (must be 32 bytes = 64 hex characters for AES-256)
// const hexKey = AADHAAR_SECRET_KEY;
// if (hexKey.length !== 64) {
//   throw new Error('Invalid AADHAAR_SECRET_KEY: Must be a 32-byte hex string for AES-256');
// }
// const ENCRYPTION_KEY = CryptoJS.enc.Hex.parse(hexKey);

// /**
//  * Encrypt a 12-digit Aadhaar number using AES-256-CBC with a random IV
//  * @param aadhaar - 12-digit Aadhaar number
//  * @returns Base64-encoded string (IV + ciphertext) or null if invalid
//  */
// export const encryptAadhaar = (aadhaar: string): string | null => {
//   try {
//     if (!/^\d{12}$/.test(aadhaar)) {
//       throw new Error('Invalid Aadhaar number: Must be 12 digits');
//     }

//     // Generate a random 16-byte IV
//     const iv = CryptoJS.lib.WordArray.random(16);

//     const encrypted = CryptoJS.AES.encrypt(aadhaar, ENCRYPTION_KEY, {
//       iv: iv,
//       mode: CryptoJS.mode.CBC,
//       padding: CryptoJS.pad.Pkcs7,
//     });

//     // Prepend IV to ciphertext and encode as Base64
//     const ivAndCiphertext = CryptoJS.enc.Base64.stringify(iv.concat(encrypted.ciphertext));
//     return ivAndCiphertext;
//   } catch (error) {
//     console.error('Encryption error:', error);
//     return null;
//   }
// };

// /**
//  * Decrypt an AES-256-CBC-encrypted Aadhaar string
//  * @param encryptedAadhaar - Base64-encoded string (IV + ciphertext)
//  * @returns Decrypted 12-digit Aadhaar number or null if invalid
//  */
// export const decryptAadhaar = (encryptedAadhaar: string): string | null => {
//   try {
//     if (!encryptedAadhaar) {
//       return null;
//     }

//     // Decode Base64 input
//     const ivAndCiphertext = CryptoJS.enc.Base64.parse(encryptedAadhaar);

//     // Extract IV (first 16 bytes) and ciphertext (remainder)
//     const iv = CryptoJS.lib.WordArray.create(ivAndCiphertext.words.slice(0, 4)); // 16 bytes = 4 words
//     const ciphertext = CryptoJS.lib.WordArray.create(ivAndCiphertext.words.slice(4));

//     const decrypted = CryptoJS.AES.decrypt(
//       { ciphertext: ciphertext },
//       ENCRYPTION_KEY,
//       {
//         iv: iv,
//         mode: CryptoJS.mode.CBC,
//         padding: CryptoJS.pad.Pkcs7,
//       }
//     );

//     const plaintext = decrypted.toString(CryptoJS.enc.Utf8);

//     if (!/^\d{12}$/.test(plaintext)) {
//       return null; // Return null instead of throwing to handle gracefully
//     }

//     return plaintext;
//   } catch (error) {
//     console.error('Decryption error:', error);
//     return null;
//   }
// };

// /**
//  * Mask Aadhaar number as XXXX-XXXX-1234
//  * @param aadhaar - 12-digit Aadhaar number
//  * @returns Masked string or original input if invalid
//  */
// export const maskAadhaar = (aadhaar: string): string => {
//   if (!/^\d{12}$/.test(aadhaar)) {
//     return aadhaar;
//   }
//   return `********${aadhaar.slice(-4)}`;
// };






import CryptoJS from 'crypto-js';
import { AADHAAR_SECRET_KEY } from '@env';

const hexKey = AADHAAR_SECRET_KEY;
if (hexKey.length !== 64) {
  throw new Error('Invalid AADHAAR_SECRET_KEY: Must be a 32-byte hex string for AES-256');
}
const ENCRYPTION_KEY = CryptoJS.enc.Hex.parse(hexKey);

const IV_LENGTH_BYTES = 16;

export const encryptAadhaar = (aadhaar: string): string | null => {
  try {
    console.log("encryptAadhaar",aadhaar)
    if (!/^\d{12}$/.test(aadhaar)) {
      throw new Error('Invalid Aadhaar number: Must be 12 digits');
    }

    // Generate a 16-byte IV
    const iv = CryptoJS.lib.WordArray.random(IV_LENGTH_BYTES);

    const encrypted = CryptoJS.AES.encrypt(aadhaar, ENCRYPTION_KEY, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    // Return IV and ciphertext as hex, separated by ':'
    return `${iv.toString(CryptoJS.enc.Hex)}:${encrypted.ciphertext.toString(CryptoJS.enc.Hex)}`;
  } catch (error) {
    console.error('Encryption error:', error);
    return null;
  }
};

export const decryptAadhaar = (encryptedText: string): string | null => {
  try {
    console.log("decryptAadhaar",encryptedText)

    if (!encryptedText || typeof encryptedText !== 'string') {
      return null;
    }

    const [ivHex, cipherHex] = encryptedText.split(':');
    if (!ivHex || !cipherHex || ivHex.length !== 32) {
      return null;
    }

    const iv = CryptoJS.enc.Hex.parse(ivHex);
    const ciphertext = CryptoJS.enc.Hex.parse(cipherHex);

    const cipherParams = CryptoJS.lib.CipherParams.create({ ciphertext });
    const decrypted = CryptoJS.AES.decrypt(cipherParams, ENCRYPTION_KEY, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);

    if (!/^\d{12}$/.test(plaintext)) {
      return null;
    }

    return plaintext;
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
};

export const maskAadhaar = (aadhaar: string): string => {
  if (!/^\d{12}$/.test(aadhaar)) {
    return aadhaar;
  }
  return `********${aadhaar.slice(-4)}`;
};

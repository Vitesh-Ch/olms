import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';
// import { AADHAAR_SECRET_KEY } from '@env';

if (!process.env.AADHAAR_SECRET_KEY) {
    throw new Error('Unable to find the key');
}
  
const Key = process.env.AADHAAR_SECRET_KEY;
const IV_LENGTH = 16;
const SECRET_KEY = Buffer.from(
    Key,
  'hex'
).slice(0, 32);

export const maskAadhaar = (value: string): string => {
    const clean = value.replace(/\D/g, '');
    if (clean.length <= 4) return clean;
    return '********' + clean.slice(-4);
};

export const encryptAadhaar = (text: string) => {
  try {
    if (!/^\d{12}$/.test(text)) {
      return text;
    }
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv('aes-256-cbc', SECRET_KEY, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (error) {
    console.error(error);
  }
};

export const decryptAadhaar = (encryptedText: string) => {
  try {
    if (!encryptedText || typeof encryptedText !== 'string') {
      return '';
    }

    if (!encryptedText.includes(':')) {
      return encryptedText;
    }

    const [ivHex, encrypted] = encryptedText.split(':');
    if (!ivHex || ivHex.length !== 32 || !encrypted) {
      return encryptedText;
    }

    const iv = Buffer.from(ivHex, 'hex');
    if (iv.length !== IV_LENGTH) {
      return encryptedText;
    }

    const decipher = createDecipheriv('aes-256-cbc', SECRET_KEY, iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    if (!/^\d{12}$/.test(decrypted)) {
      return encryptedText;
    }

    return decrypted;
  } catch (error: unknown) {
     console.error(error);
  }
};
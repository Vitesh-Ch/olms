import { SmsSender } from "./smsSender";
import https from 'https';
import crypto from 'crypto';
import querystring from 'querystring';
import { revalidatePath } from 'next/cache';

// SmsGatewayService implementing SmsSender for CDAC SMS
export class SmsGatewayService implements SmsSender {
    private smsUrlV1 = process.env.SMS_REQUEST_URL;
    private smsUrlV2 = process.env.SMS_REQUEST_URL_DLT;
    private username = 'APGOVT-AGRILABS';
    private rawPassword = 'Welcome@123';
    private senderId = 'GOVTAP';
    private secureKey = '18e141a0-29a3-418f-a2bd-7965d5a94cfb';
    private smsServiceType = 'otpmsg';
    private templateId = '1307174489162497223';
    private templateId1 = '1307174495095660991'

    private convertedToHex(data: Buffer): string {
        let hexString = '';
        for (let i = 0; i < data.length; i++) {
            const halfOfByte = (data[i] >>> 4) & 0x0F;
            const lowerHalfOfByte = data[i] & 0x0F;
            hexString += (halfOfByte < 10 ? String.fromCharCode(halfOfByte + 48) : String.fromCharCode(halfOfByte + 87));
            hexString += (lowerHalfOfByte < 10 ? String.fromCharCode(lowerHalfOfByte + 48) : String.fromCharCode(lowerHalfOfByte + 87));
        }
        return hexString;
    }

    private MD5(text: string): string {
        const md = crypto.createHash('md5');
        md.update(text, 'utf-8');
        const md5 = md.digest();
        return this.convertedToHex(md5);
    }

    private generateHashKey(message: string): string {
        const combined = this.username + this.senderId + message + this.secureKey;
        return crypto.createHash('sha512').update(combined).digest('hex');
    }

    async sendOtp(phoneNumber: string, otp: string, name: string, version: '1' | '2' = '2'): Promise<void> {
        try {
            const message = `Dear ${name}, your OTP is ${otp}. This is valid only for 10 mins and can be used only once. OLMS, DOA, APGOVT.`;
            const encryptedPassword = this.MD5(this.rawPassword);
            const key = this.generateHashKey(message);

            const postData: Record<string, string> = {
                senderid: this.senderId,
                message: message,
                content: message,
                smsservicetype: this.smsServiceType,
                username: this.username,
                password: this.rawPassword, // Using raw password as per original logic
                key: key,
                templateid: this.templateId,
                otpTemplateId: this.templateId,
            };

            if (version === '2') {
                postData['bulkmobno'] = phoneNumber;
            } else {
                postData['mobileno'] = phoneNumber;
            }

            const postDataString = querystring.stringify(postData);
            const requestUrl = version === '2' ? this.smsUrlV2 : this.smsUrlV1;
            if (!requestUrl) {
                throw new Error('SMS request URL is not defined');
            }
            const url = new URL(requestUrl);

            const options: https.RequestOptions = {
                hostname: url.hostname,
                path: url.pathname,
                port: 443,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Content-Length': Buffer.byteLength(postDataString),
                },
            };

            const responseData = await new Promise<string>((resolve, reject) => {
                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => (data += chunk));
                    res.on('end', () => resolve(data));
                });

                req.on('error', (e) => reject(e));
                req.write(postDataString);
                req.end();
            });

            console.log(`SMS sent successfully to ${phoneNumber}:`, responseData);
        } catch (error) {
            console.error(`Error sending message to ${phoneNumber} by CDAC:`, error);
            throw new Error('Failed to send SMS');
        }
    }
    async sendSmsForLegacyApplicant(phoneNumber: string, licenseId: string, version: '1' | '2' = '2'): Promise<void> {
        try {
            const message = `Dear License Holder, please use the link below to complete your OLMS license information - https://olms.co.in/applicant/legacy/pesticides?license_id=${licenseId} - OLMS, DOA, APGOVT`;
            const encryptedPassword = this.MD5(this.rawPassword);
            const key = this.generateHashKey(message);

            const postData: Record<string, string> = {
                senderid: this.senderId,
                message: message,
                content: message,
                smsservicetype: this.smsServiceType,
                username: this.username,
                password: this.rawPassword, // Using raw password as per original logic
                key: key,
                templateid: this.templateId1,
                otpTemplateId: this.templateId,
            };

            if (version === '2') {
                postData['bulkmobno'] = phoneNumber;
            } else {
                postData['mobileno'] = phoneNumber;
            }

            const postDataString = querystring.stringify(postData);
            const requestUrl = version === '2' ? this.smsUrlV2 : this.smsUrlV1;
            if (!requestUrl) {
                throw new Error('SMS request URL is not defined');
            }
            const url = new URL(requestUrl);

            const options: https.RequestOptions = {
                hostname: url.hostname,
                path: url.pathname,
                port: 443,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Content-Length': Buffer.byteLength(postDataString),
                },
            };

            const responseData = await new Promise<string>((resolve, reject) => {
                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => (data += chunk));
                    res.on('end', () => resolve(data));
                });

                req.on('error', (e) => reject(e));
                req.write(postDataString);
                req.end();
            });

            console.log(`SMS sent successfully to ${phoneNumber}:`, responseData);
        } catch (error) {
            console.error(`Error sending message to ${phoneNumber} by CDAC:`, error);
            throw new Error('Failed to send SMS');
        }
    }

    async sendSMSForApplication(phoneNumber: string, message: string, templateId: string, version: '1' | '2' = '2'): Promise<void> {
        try {
            const encryptedPassword = this.MD5(this.rawPassword);
            const key = this.generateHashKey(message);

            const postData: Record<string, string> = {
                senderid: this.senderId,
                message: message,
                content: message,
                smsservicetype: this.smsServiceType,
                username: this.username,
                password: this.rawPassword,
                key: key,
                templateid: templateId,
                otpTemplateId: this.templateId,
            };

            if (version === '2') {
                postData['bulkmobno'] = phoneNumber;
            } else {
                postData['mobileno'] = phoneNumber;
            }

            const postDataString = querystring.stringify(postData);
            const requestUrl = version === '2' ? this.smsUrlV2 : this.smsUrlV1;
            if (!requestUrl) {
                throw new Error('SMS request URL is not defined');
            }
            const url = new URL(requestUrl);

            const options: https.RequestOptions = {
                hostname: url.hostname,
                path: url.pathname,
                port: 443,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Content-Length': Buffer.byteLength(postDataString),
                },
            };

            const responseData = await new Promise<string>((resolve, reject) => {
                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => (data += chunk));
                    res.on('end', () => resolve(data));
                });

                req.on('error', (e) => reject(e));
                req.write(postDataString);
                req.end();
            });

            console.log(`SMS sent successfully to ${phoneNumber}:`, responseData);
        } catch (error) {
            console.error(`Error sending message to ${phoneNumber} by CDAC:`, error);
            throw new Error('Failed to send SMS');
        }
    }
}

import { SmsGatewayService } from "./smsGatewayService";

interface SmsSender {
    sendOtp(phoneNumber: string, otp: string, name: string): Promise<void>;
    sendSmsForLegacyApplicant(phoneNumber: string, name: string): Promise<void>;
    sendSMSForApplication(phoneNumber: string, message: string, templateId: string): Promise<void>;
}

const initializeSmsGateway = (type: 'smsGateway' | 'twilio') => {
    if (type === 'smsGateway') {
        return new SmsGatewayService();
    }
    throw new Error(`Unsupported cache type: ${type}`);
};


export type { SmsSender };
export { initializeSmsGateway };
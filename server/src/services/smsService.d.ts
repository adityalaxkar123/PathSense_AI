export interface SMSResult {
    success: boolean;
    to: string;
    messageSid?: string;
    error?: string;
}
/**
 * Send SMS using Twilio
 */
export declare function sendSMS(to: string, message: string): Promise<SMSResult>;
declare const _default: {
    sendSMS: typeof sendSMS;
};
export default _default;

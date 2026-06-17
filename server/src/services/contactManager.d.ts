/**
 * Contact Manager Module
 * Handles emergency contact alerts for PathSense-AI
 */
import { type SMSResult } from './smsService.js';
interface Contact {
    name: string;
    phone: string;
}
interface AlertResult {
    contact: Contact;
    smsResult: SMSResult;
}
interface CallResult {
    success: boolean;
    callSid?: string;
    error?: string;
}
interface CallDispatchResult {
    contact: Contact;
    callResult: CallResult;
}
export type AlertTarget = 'CONTACTS' | 'EMERGENCY';
interface AlertDispatchOptions {
    target: AlertTarget;
    locationLink: string;
}
/**
 * Fetch emergency contacts from storage
 */
declare function getContacts(): Contact[];
/**
 * Send emergency alert to all contacts via SMS
 */
export declare function send_alert_to_contacts(message: string): Promise<AlertResult[]>;
export declare function ring_emergency_friend_on_timeout(spokenMessage?: string): Promise<CallDispatchResult>;
export declare function send_alert_by_priority(message: string, options: AlertDispatchOptions): Promise<AlertResult[]>;
declare const _default: {
    ring_emergency_friend_on_timeout: typeof ring_emergency_friend_on_timeout;
    send_alert_by_priority: typeof send_alert_by_priority;
    send_alert_to_contacts: typeof send_alert_to_contacts;
    getContacts: typeof getContacts;
};
export default _default;

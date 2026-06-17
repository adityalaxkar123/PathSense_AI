/**
 * Contact Manager Module
 * Handles emergency contact alerts for PathSense-AI
 */
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import Twilio from 'twilio';
import { sendSMS } from './smsService.js';
const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = join(__dirname, '../data/contacts.json');
/**
 * Fetch emergency contacts from storage
 */
function getContacts() {
    if (!existsSync(DATA_FILE)) {
        console.warn('[ContactManager] No contacts file found at:', DATA_FILE);
        return [];
    }
    try {
        const data = readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    }
    catch (err) {
        console.error('[ContactManager] Failed to read contacts:', err);
        return [];
    }
}
/**
 * Send emergency alert to all contacts via SMS
 */
export async function send_alert_to_contacts(message) {
    const contacts = getContacts();
    if (contacts.length === 0) {
        console.warn('[ContactManager] No emergency contacts configured');
        return [];
    }
    console.log(`[ContactManager] Sending SOS to ${contacts.length} contact(s)`);
    const results = [];
    for (const contact of contacts) {
        console.log(`[ContactManager] Alerting ${contact.name} (${contact.phone})`);
        const smsResult = await sendSMS(contact.phone, message);
        results.push({ contact, smsResult });
        if (smsResult.success) {
            console.log(`[ContactManager] SMS sent to ${contact.name}`);
        }
        else {
            console.error(`[ContactManager] SMS failed for ${contact.name}: ${smsResult.error}`);
        }
    }
    const successCount = results.filter(r => r.smsResult.success).length;
    console.log(`[ContactManager] Alert complete: ${successCount}/${contacts.length} SMS sent`);
    return results;
}
function getEmergencyPhoneNumber(contacts) {
    const markedEmergencyContact = contacts.find((contact) => contact.isEmergency === true);
    if (markedEmergencyContact?.phone) {
        return markedEmergencyContact.phone;
    }
    const envEmergencyNumber = process.env.EMERGENCY_PHONE_NUMBER?.trim();
    if (envEmergencyNumber && envEmergencyNumber.length > 0) {
        return envEmergencyNumber;
    }
    return '108';
}
function buildMessageWithLocation(message, locationLink) {
    return `${message}\nLocation: ${locationLink}`;
}
function escapeXml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&apos;');
}
function getTimeoutAlertPhone() {
    const envTimeoutPhone = process.env.TIMEOUT_ALERT_PHONE?.trim();
    if (envTimeoutPhone && envTimeoutPhone.length > 0) {
        return envTimeoutPhone;
    }
    return getEmergencyPhoneNumber(getContacts()) || '108';
}
function getCallTarget(contacts) {
    const timeoutAlertPhone = getTimeoutAlertPhone();
    const matched = contacts.find((contact) => contact.phone === timeoutAlertPhone);
    if (matched) {
        return matched;
    }
    return {
        name: 'Emergency Friend',
        phone: timeoutAlertPhone,
    };
}
export async function ring_emergency_friend_on_timeout(spokenMessage) {
    const contacts = getContacts();
    const contact = getCallTarget(contacts);
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
    const demoMode = process.env.DEMO_MODE === 'true';
    const message = spokenMessage?.trim() ||
        'Emergency alert. Your friend may have fallen and is not responding. Please check immediately.';
    if (demoMode) {
        return {
            contact,
            callResult: {
                success: true,
                callSid: `DEMO_CALL_${Date.now()}`,
            },
        };
    }
    if (!accountSid || !authToken || !twilioPhoneNumber) {
        return {
            contact,
            callResult: {
                success: false,
                error: 'Twilio call configuration missing. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER.',
            },
        };
    }
    try {
        const client = Twilio(accountSid, authToken);
        const call = await client.calls.create({
            to: contact.phone,
            from: twilioPhoneNumber,
            twiml: `<Response><Say voice=\"alice\">${escapeXml(message)}</Say></Response>`,
        });
        return {
            contact,
            callResult: {
                success: true,
                callSid: call.sid,
            },
        };
    }
    catch (error) {
        const messageText = error instanceof Error ? error.message : 'Failed to place emergency call';
        return {
            contact,
            callResult: {
                success: false,
                error: messageText,
            },
        };
    }
}
export async function send_alert_by_priority(message, options) {
    const contacts = getContacts();
    const smsBody = buildMessageWithLocation(message, options.locationLink);
    const results = [];
    if (options.target === 'CONTACTS') {
        if (contacts.length === 0) {
            console.warn('[ContactManager] CONTACTS action requested but no contacts configured');
            return [];
        }
        for (const contact of contacts) {
            const smsResult = await sendSMS(contact.phone, smsBody);
            results.push({ contact, smsResult });
        }
        return results;
    }
    // EMERGENCY target: all contacts + emergency number fallback/override.
    const emergencyNumber = getEmergencyPhoneNumber(contacts);
    const recipientsByPhone = new Map();
    for (const contact of contacts) {
        recipientsByPhone.set(contact.phone, contact);
    }
    if (emergencyNumber) {
        recipientsByPhone.set(emergencyNumber, {
            name: 'Emergency Services',
            phone: emergencyNumber,
        });
    }
    if (recipientsByPhone.size === 0) {
        console.warn('[ContactManager] EMERGENCY action requested but no recipients configured');
        return [];
    }
    for (const recipient of recipientsByPhone.values()) {
        const smsResult = await sendSMS(recipient.phone, smsBody);
        results.push({ contact: recipient, smsResult });
    }
    return results;
}
export default {
    ring_emergency_friend_on_timeout,
    send_alert_by_priority,
    send_alert_to_contacts,
    getContacts,
};

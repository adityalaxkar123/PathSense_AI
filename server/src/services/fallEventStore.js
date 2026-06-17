import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = join(__dirname, '../data/fall-events.json');
function ensureStoreFile() {
    const folder = dirname(DATA_FILE);
    if (!existsSync(folder)) {
        mkdirSync(folder, { recursive: true });
    }
    if (!existsSync(DATA_FILE)) {
        writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
}
function readEvents() {
    ensureStoreFile();
    try {
        const raw = readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch (error) {
        console.error('[FallEventStore] Failed to read store, resetting file:', error);
        writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
        return [];
    }
}
function writeEvents(events) {
    ensureStoreFile();
    writeFileSync(DATA_FILE, JSON.stringify(events, null, 2), 'utf-8');
}
export function appendFallEvent(record) {
    const events = readEvents();
    events.push(record);
    writeEvents(events);
}
export function getRecentFallEvents(limit = 25) {
    const events = readEvents();
    return events.slice(-Math.max(1, limit)).reverse();
}

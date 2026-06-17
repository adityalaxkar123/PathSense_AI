import type { FallDispatchSummary, FallEventRequest, FallStatus } from '../types/fall.js';
export interface StoredFallEvent {
    eventId: string;
    createdAt: string;
    status: FallStatus;
    sosTriggered: boolean;
    dispatch: FallDispatchSummary;
    request: FallEventRequest;
}
export declare function appendFallEvent(record: StoredFallEvent): void;
export declare function getRecentFallEvents(limit?: number): StoredFallEvent[];

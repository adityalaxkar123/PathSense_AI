import type { FallEventRequest, FallEventResponse, ValidationResult } from "../types/fall.js";
/**
 * Validates a fall event based on motion score and orientation change.
 */
export declare function validateFall(motionScore: number, orientationChange: boolean): ValidationResult;
/**
 * Handles the complete fall event workflow.
 */
export declare function handleFallEvent(request: FallEventRequest): Promise<FallEventResponse>;
declare const _default: {
    validateFall: typeof validateFall;
    handleFallEvent: typeof handleFallEvent;
};
export default _default;

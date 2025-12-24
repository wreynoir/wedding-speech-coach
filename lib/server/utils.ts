/**
 * Shared server utilities for the Wedding Speech Coach API
 */

import type { components } from '../api/schema';

type ErrorCode = components['schemas']['ErrorResponse']['error']['code'];

/**
 * Generates a deterministic draft ID based on content hash
 * For MVP, uses a simple prefix + timestamp approach for uniqueness
 * In production, this could use content hashing for true determinism
 */
export function generateDraftId(seed: string): string {
    // Simple hash function for deterministic IDs
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        const char = seed.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return `draft_${Math.abs(hash).toString(36)}`;
}

/**
 * Count words in a text string
 */
export function countWords(text: string): number {
    return text
        .trim()
        .split(/\s+/)
        .filter(word => word.length > 0)
        .length;
}

/**
 * Estimate speaking time in minutes based on word count
 * Average speaking rate is approximately 150 words per minute
 */
export function estimateSpeakingTime(wordCount: number): number {
    const WORDS_PER_MINUTE = 150;
    return Math.round((wordCount / WORDS_PER_MINUTE) * 10) / 10; // Round to 1 decimal
}

/**
 * Format an error response matching the ErrorResponse schema from the contract
 */
export function formatErrorResponse(
    code: ErrorCode,
    message: string,
    details?: Record<string, unknown>
): components['schemas']['ErrorResponse'] {
    return {
        error: {
            code,
            message,
            ...(details && { details }),
        },
    };
}

/**
 * Get a fixed timestamp for deterministic responses
 * Uses a consistent format: ISO 8601
 */
export function getTimestamp(): string {
    return new Date().toISOString();
}

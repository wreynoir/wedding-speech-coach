/**
 * Zod validation schemas matching the OpenAPI contract
 */

import { z } from 'zod';

// Enum schemas matching contract definitions
export const SpeakerRoleSchema = z.enum(['best_man', 'maid_of_honor', 'parent', 'other']);
export const ToneTypeSchema = z.enum(['heartfelt', 'funny', 'balanced', 'formal']);
export const AudienceTypeSchema = z.enum(['kids_present', 'elders_present', 'work_colleagues']);
export const RefineActionSchema = z.enum([
    'shorten',
    'lengthen',
    'add_humor',
    'more_heartfelt',
    'more_formal',
    'less_formal',
    'regenerate',
]);

/**
 * Schema for POST /drafts/generate request body
 * Matches GenerateDraftRequest in openapi.yaml
 */
export const GenerateDraftRequestSchema = z.object({
    role: SpeakerRoleSchema,
    speakerName: z.string().min(1).max(100).optional(),
    brideName: z.string().min(1).max(100).optional(),
    groomName: z.string().min(1).max(100).optional(),
    relationship: z.string().min(10).max(1000),
    anecdotes: z.array(z.string().max(2000)).min(0).max(5).optional(),
    specialBit: z.string().max(1000).optional(),
    tone: ToneTypeSchema,
    lengthMinutes: z.number().int().min(1).max(10),
    audience: z.array(AudienceTypeSchema).optional(),
    boundaries: z.string().max(500).optional(),
});

/**
 * Schema for POST /drafts/refine request body
 * Matches RefineDraftRequest in openapi.yaml
 */
export const RefineDraftRequestSchema = z.object({
    draftId: z.string().optional(),
    currentContent: z.string().min(1).max(10000),
    action: RefineActionSchema,
    instructions: z.string().max(500).optional(),
});

// Type exports for use in route handlers
export type GenerateDraftRequest = z.infer<typeof GenerateDraftRequestSchema>;
export type RefineDraftRequest = z.infer<typeof RefineDraftRequestSchema>;
export type SpeakerRole = z.infer<typeof SpeakerRoleSchema>;
export type ToneType = z.infer<typeof ToneTypeSchema>;
export type AudienceType = z.infer<typeof AudienceTypeSchema>;
export type RefineAction = z.infer<typeof RefineActionSchema>;

/**
 * Format Zod errors into a contract-compliant details object
 */
export function formatZodErrors(error: z.ZodError): Record<string, string[]> {
    const details: Record<string, string[]> = {};

    for (const issue of error.issues) {
        const path = issue.path.join('.') || 'root';
        if (!details[path]) {
            details[path] = [];
        }
        details[path].push(issue.message);
    }

    return details;
}

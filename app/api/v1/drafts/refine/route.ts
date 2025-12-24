/**
 * POST /api/v1/drafts/refine
 * 
 * Refine an existing speech draft with specific actions
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { RefineDraftRequestSchema, formatZodErrors } from '@/lib/server/validation';
import { refineSpeech } from '@/lib/server/llm';
import { formatErrorResponse } from '@/lib/server/utils';

export async function POST(request: Request) {
    try {
        // Parse JSON body
        let body: unknown;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                formatErrorResponse('VALIDATION_ERROR', 'Invalid JSON body'),
                { status: 400 }
            );
        }

        // Validate request body against schema
        const validatedData = RefineDraftRequestSchema.parse(body);

        // For MVP, we don't track drafts server-side, so we skip 404 logic
        // In a real app, you'd check if draftId exists in a database

        // Refine speech (uses LLM or falls back to templates)
        const draft = await refineSpeech(validatedData);

        return NextResponse.json(draft, { status: 200 });

    } catch (error) {
        // Handle Zod validation errors
        if (error instanceof ZodError) {
            return NextResponse.json(
                formatErrorResponse('VALIDATION_ERROR', 'Request validation failed', formatZodErrors(error)),
                { status: 422 }
            );
        }

        // Handle other errors
        console.error('Draft refinement error:', error);

        return NextResponse.json(
            formatErrorResponse('GENERATION_FAILED', 'Failed to refine speech draft'),
            { status: 500 }
        );
    }
}

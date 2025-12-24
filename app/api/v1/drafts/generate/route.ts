/**
 * POST /api/v1/drafts/generate
 * 
 * Generate a speech draft based on wizard inputs
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { GenerateDraftRequestSchema, formatZodErrors } from '@/lib/server/validation';
import { generateSpeech } from '@/lib/server/llm';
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
        const validatedData = GenerateDraftRequestSchema.parse(body);

        // Generate speech (uses LLM or falls back to templates)
        const draft = await generateSpeech(validatedData);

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
        console.error('Draft generation error:', error);

        // Check if it's a service availability issue
        if (error instanceof Error && error.message.includes('API error')) {
            return NextResponse.json(
                formatErrorResponse('SERVICE_UNAVAILABLE', 'AI service temporarily unavailable'),
                { status: 503 }
            );
        }

        return NextResponse.json(
            formatErrorResponse('GENERATION_FAILED', 'Failed to generate speech draft'),
            { status: 500 }
        );
    }
}

/**
 * Tests for POST /api/v1/drafts/refine endpoint
 */

import { describe, it, expect } from 'vitest';
import { POST } from '@/app/api/v1/drafts/refine/route';

// Helper to create a mock Request
function createRequest(body: unknown): Request {
    return new Request('http://localhost/api/v1/drafts/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
}

const SAMPLE_SPEECH = `Ladies and gentlemen, for those who don't know me, I'm honored to stand here today as the best man.

We've been best friends since college, meeting freshman year in the dorms.

Let me share a story that captures who they really are.

The time he got lost in Barcelona and ended up at a flamenco show.

Their love story is a reminder to all of us about what truly matters.

Ladies and gentlemen, please raise your glasses to the happy couple. Cheers!`;

describe('POST /api/v1/drafts/refine', () => {
    describe('Happy Path', () => {
        it('should refine a draft with valid input', async () => {
            const request = createRequest({
                currentContent: SAMPLE_SPEECH,
                action: 'shorten',
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data).toHaveProperty('draftId');
            expect(data).toHaveProperty('content');
            expect(data).toHaveProperty('wordCount');
            expect(data).toHaveProperty('estimatedMinutes');
            expect(data).toHaveProperty('createdAt');
        });

        it('should handle add_humor action', async () => {
            const request = createRequest({
                currentContent: SAMPLE_SPEECH,
                action: 'add_humor',
                instructions: 'Add a joke about golf',
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data.content).not.toBe(SAMPLE_SPEECH);
        });

        it('should handle more_heartfelt action', async () => {
            const request = createRequest({
                draftId: 'draft_abc123',
                currentContent: SAMPLE_SPEECH,
                action: 'more_heartfelt',
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data).toHaveProperty('content');
        });

        it('should support all valid refine actions', async () => {
            const actions = [
                'shorten',
                'lengthen',
                'add_humor',
                'more_heartfelt',
                'more_formal',
                'less_formal',
                'regenerate',
            ] as const;

            for (const action of actions) {
                const request = createRequest({
                    currentContent: SAMPLE_SPEECH,
                    action,
                });

                const response = await POST(request);
                expect(response.status).toBe(200);
            }
        });

        it('should produce deterministic output for same input', async () => {
            const input = {
                currentContent: SAMPLE_SPEECH,
                action: 'shorten',
            };

            const response1 = await POST(createRequest(input));
            const data1 = await response1.json();

            const response2 = await POST(createRequest(input));
            const data2 = await response2.json();

            expect(data1.content).toBe(data2.content);
        });
    });

    describe('Validation Errors', () => {
        it('should return 400 for invalid JSON', async () => {
            const request = new Request('http://localhost/api/v1/drafts/refine', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: 'not valid json{',
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error.code).toBe('VALIDATION_ERROR');
            expect(data.error.message).toBe('Invalid JSON body');
        });

        it('should return 422 for missing currentContent', async () => {
            const request = createRequest({
                action: 'shorten',
                // missing currentContent
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });

        it('should return 422 for missing action', async () => {
            const request = createRequest({
                currentContent: SAMPLE_SPEECH,
                // missing action
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });

        it('should return 422 for invalid action enum', async () => {
            const request = createRequest({
                currentContent: SAMPLE_SPEECH,
                action: 'invalid_action',
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });

        it('should return 422 for empty currentContent', async () => {
            const request = createRequest({
                currentContent: '',
                action: 'shorten',
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });
    });
});

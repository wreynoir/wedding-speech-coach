/**
 * Tests for POST /api/v1/drafts/generate endpoint
 */

import { describe, it, expect } from 'vitest';
import { POST } from '@/app/api/v1/drafts/generate/route';

// Helper to create a mock Request
function createRequest(body: unknown): Request {
    return new Request('http://localhost/api/v1/drafts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
}

describe('POST /api/v1/drafts/generate', () => {
    describe('Happy Path', () => {
        it('should generate a draft with valid input', async () => {
            const request = createRequest({
                role: 'best_man',
                relationship: 'We have been best friends since college, meeting in freshman year.',
                anecdotes: ['The time he got lost in Barcelona'],
                tone: 'balanced',
                lengthMinutes: 3,
                audience: ['elders_present'],
                boundaries: 'Do not mention the Vegas trip',
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data).toHaveProperty('draftId');
            expect(data).toHaveProperty('content');
            expect(data).toHaveProperty('wordCount');
            expect(data).toHaveProperty('estimatedMinutes');
            expect(data).toHaveProperty('createdAt');
            expect(typeof data.draftId).toBe('string');
            expect(typeof data.content).toBe('string');
            expect(typeof data.wordCount).toBe('number');
            expect(typeof data.estimatedMinutes).toBe('number');
            expect(data.content.length).toBeGreaterThan(0);
        });

        it('should generate a draft with minimal required fields', async () => {
            const request = createRequest({
                role: 'maid_of_honor',
                relationship: 'I am the brides sister and we grew up together.',
                tone: 'heartfelt',
                lengthMinutes: 1,
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data).toHaveProperty('draftId');
            expect(data).toHaveProperty('content');
        });

        it('should produce deterministic output for same input', async () => {
            const input = {
                role: 'parent',
                relationship: 'I am the father of the bride and have watched her grow.',
                tone: 'formal',
                lengthMinutes: 5,
            };

            const response1 = await POST(createRequest(input));
            const data1 = await response1.json();

            const response2 = await POST(createRequest(input));
            const data2 = await response2.json();

            expect(data1.content).toBe(data2.content);
            expect(data1.draftId).toBe(data2.draftId);
        });
    });

    describe('Validation Errors', () => {
        it('should return 400 for invalid JSON', async () => {
            const request = new Request('http://localhost/api/v1/drafts/generate', {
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

        it('should return 422 for missing required fields', async () => {
            const request = createRequest({
                role: 'best_man',
                // missing relationship, tone, lengthMinutes
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
            expect(data.error.message).toBe('Request validation failed');
            expect(data.error.details).toBeDefined();
        });

        it('should return 422 for invalid role enum', async () => {
            const request = createRequest({
                role: 'invalid_role',
                relationship: 'We have been friends for many years now.',
                tone: 'balanced',
                lengthMinutes: 3,
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });

        it('should return 422 for invalid tone enum', async () => {
            const request = createRequest({
                role: 'best_man',
                relationship: 'We have been friends for many years now.',
                tone: 'silly', // not a valid tone
                lengthMinutes: 3,
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });

        it('should return 422 for relationship too short', async () => {
            const request = createRequest({
                role: 'best_man',
                relationship: 'Short', // less than 10 chars
                tone: 'balanced',
                lengthMinutes: 3,
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });

        it('should return 422 for lengthMinutes out of range', async () => {
            const request = createRequest({
                role: 'best_man',
                relationship: 'We have been friends for many years now.',
                tone: 'balanced',
                lengthMinutes: 20, // max is 10
            });

            const response = await POST(request);
            const data = await response.json();

            expect(response.status).toBe(422);
            expect(data.error.code).toBe('VALIDATION_ERROR');
        });
    });
});

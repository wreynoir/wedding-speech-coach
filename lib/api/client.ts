/**
 * Wedding Speech Coach API Client
 *
 * Typed OpenAPI client using openapi-fetch.
 * Base URL is relative to allow same-origin requests.
 *
 * Usage:
 *   import { api } from '@/lib/api/client';
 *   const { data, error } = await api.POST('/drafts/generate', { body: {...} });
 */

import createClient from 'openapi-fetch';
import type { paths } from './schema';

/**
 * Typed API client instance.
 * Uses relative baseUrl for same-origin requests.
 */
export const api = createClient<paths>({
    baseUrl: '/api/v1',
});

export type { paths };

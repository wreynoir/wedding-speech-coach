export interface paths {
    "/drafts/generate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Generate a speech draft
         * @description Creates an initial speech draft based on user inputs from the wizard.
         *     The AI generates a complete speech respecting tone, length, and boundaries.
         */
        post: operations["generateDraft"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/drafts/refine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refine an existing draft
         * @description Applies a refinement action to an existing draft.
         *     Supports actions like shortening, adding humor, or changing tone.
         */
        post: operations["refineDraft"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * @description The role of the person giving the speech
         * @enum {string}
         */
        SpeakerRole: "best_man" | "maid_of_honor" | "parent" | "other";
        /**
         * @description The desired tone of the speech
         * @enum {string}
         */
        ToneType: "heartfelt" | "funny" | "balanced" | "formal";
        /**
         * @description Audience composition flags
         * @enum {string}
         */
        AudienceType: "kids_present" | "elders_present" | "work_colleagues";
        /**
         * @description Type of refinement to apply
         * @enum {string}
         */
        RefineAction: "shorten" | "lengthen" | "add_humor" | "more_heartfelt" | "more_formal" | "less_formal" | "regenerate";
        GenerateDraftRequest: {
            role: components["schemas"]["SpeakerRole"];
            /** @description Name of the speaker giving the speech */
            speakerName?: string;
            /** @description Name of the bride */
            brideName?: string;
            /** @description Name of the groom */
            groomName?: string;
            /** @description Description of the speaker's relationship to the couple */
            relationship: string;
            /** @description Personal stories or memories to include */
            anecdotes?: string[];
            /** @description Optional special bit, gag, or prop the speaker plans to use */
            specialBit?: string;
            tone: components["schemas"]["ToneType"];
            /** @description Target speech length in minutes */
            lengthMinutes: number;
            /** @description Flags indicating audience composition */
            audience?: components["schemas"]["AudienceType"][];
            /** @description Topics or subjects to avoid in the speech */
            boundaries?: string;
        };
        RefineDraftRequest: {
            /** @description Optional ID of the original draft */
            draftId?: string;
            /** @description The current speech content to refine */
            currentContent: string;
            action: components["schemas"]["RefineAction"];
            /** @description Additional instructions for the refinement */
            instructions?: string;
        };
        DraftResponse: {
            /** @description Unique identifier for the draft */
            draftId: string;
            /** @description The generated or refined speech content */
            content: string;
            /** @description Number of words in the speech */
            wordCount: number;
            /**
             * Format: float
             * @description Estimated speaking time in minutes
             */
            estimatedMinutes: number;
            /**
             * Format: date-time
             * @description Timestamp when the draft was created/updated
             */
            createdAt: string;
        };
        ErrorResponse: {
            error: {
                /**
                 * @description Machine-readable error code
                 * @enum {string}
                 */
                code: "VALIDATION_ERROR" | "NOT_FOUND" | "GENERATION_FAILED" | "SERVICE_UNAVAILABLE" | "INTERNAL_ERROR";
                /** @description Human-readable error message */
                message: string;
                /** @description Additional error context (e.g., field-level validation errors) */
                details?: {
                    [key: string]: unknown;
                };
            };
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    generateDraft: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "role": "best_man",
                 *       "relationship": "We've been best friends since college. Met freshman year in the dorms.",
                 *       "anecdotes": [
                 *         "The time he got lost in Barcelona and ended up at a flamenco show",
                 *         "How he practiced proposing in front of my dog"
                 *       ],
                 *       "tone": "balanced",
                 *       "lengthMinutes": 3,
                 *       "audience": [
                 *         "elders_present",
                 *         "kids_present"
                 *       ],
                 *       "boundaries": "Don't mention his ex or the Vegas trip"
                 *     }
                 */
                "application/json": components["schemas"]["GenerateDraftRequest"];
            };
        };
        responses: {
            /** @description Draft generated successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "draftId": "draft_abc123",
                     *       "content": "Ladies and gentlemen, for those who don't know me, I'm Jake, and I've had the privilege of being Tom's best friend for the past twelve years...",
                     *       "wordCount": 450,
                     *       "estimatedMinutes": 3,
                     *       "createdAt": "2024-01-15T10:30:00Z"
                     *     }
                     */
                    "application/json": components["schemas"]["DraftResponse"];
                };
            };
            /** @description Invalid request parameters */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Validation error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description AI generation failed */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Service temporarily unavailable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    refineDraft: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                /**
                 * @example {
                 *       "draftId": "draft_abc123",
                 *       "currentContent": "Ladies and gentlemen, for those who don't know me...",
                 *       "action": "add_humor",
                 *       "instructions": "Add a light joke about his golf obsession"
                 *     }
                 */
                "application/json": components["schemas"]["RefineDraftRequest"];
            };
        };
        responses: {
            /** @description Draft refined successfully */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DraftResponse"];
                };
            };
            /** @description Invalid request parameters */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Draft not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description AI refinement failed */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
}

/**
 * LLM integration with deterministic fallback
 * 
 * If OPENAI_API_KEY is set, uses OpenAI for generation.
 * Otherwise, falls back to template-based deterministic output.
 */

import type { components } from '../api/schema';
import type { GenerateDraftRequest, RefineDraftRequest } from './validation';
import { generateTemplatedSpeech, refineTemplatedSpeech } from './templates';
import { countWords, estimateSpeakingTime, generateDraftId, getTimestamp } from './utils';

type DraftResponse = components['schemas']['DraftResponse'];

/**
 * Check if LLM integration is available
 */
export function isLLMAvailable(): boolean {
    return Boolean(process.env.OPENAI_API_KEY);
}

/**
 * Generate a speech draft
 * Uses LLM if available, otherwise falls back to templates
 */
export async function generateSpeech(
    params: GenerateDraftRequest
): Promise<DraftResponse> {
    let content: string;

    if (isLLMAvailable()) {
        try {
            content = await generateWithLLM(params);
        } catch (error) {
            // LLM failed, fall back to templates
            console.error('LLM generation failed, using fallback:', error);
            content = generateTemplatedSpeech(params);
        }
    } else {
        // No API key, use deterministic templates
        content = generateTemplatedSpeech(params);
    }

    const wordCount = countWords(content);
    const seed = `${params.role}-${params.relationship}-${params.tone}-${params.lengthMinutes}`;

    return {
        draftId: generateDraftId(seed),
        content,
        wordCount,
        estimatedMinutes: estimateSpeakingTime(wordCount),
        createdAt: getTimestamp(),
    };
}

/**
 * Refine an existing speech draft
 * Uses LLM if available, otherwise falls back to templates
 */
export async function refineSpeech(
    params: RefineDraftRequest
): Promise<DraftResponse> {
    const { currentContent, action, instructions, draftId } = params;
    let content: string;

    if (isLLMAvailable()) {
        try {
            content = await refineWithLLM(currentContent, action, instructions);
        } catch (error) {
            // LLM failed, fall back to templates
            console.error('LLM refinement failed, using fallback:', error);
            content = refineTemplatedSpeech(currentContent, action, instructions);
        }
    } else {
        // No API key, use deterministic templates
        content = refineTemplatedSpeech(currentContent, action, instructions);
    }

    const wordCount = countWords(content);
    const seed = draftId || `refined-${action}-${currentContent.slice(0, 50)}`;

    return {
        draftId: generateDraftId(seed),
        content,
        wordCount,
        estimatedMinutes: estimateSpeakingTime(wordCount),
        createdAt: getTimestamp(),
    };
}

// ============================================================================
// LLM Integration (OpenAI)
// ============================================================================

/**
 * Generate speech using OpenAI API
 */
async function generateWithLLM(params: GenerateDraftRequest): Promise<string> {
    const { role, speakerName, brideName, groomName, relationship, anecdotes = [], specialBit, tone, lengthMinutes, audience = [], boundaries } = params;

    const targetWords = lengthMinutes * 150;
    const audienceNotes = audience.length > 0
        ? `Audience includes: ${audience.join(', ')}.`
        : '';
    const boundaryNotes = boundaries
        ? `IMPORTANT: Do NOT mention: ${boundaries}`
        : '';
    const namesNote = speakerName || brideName || groomName
        ? `Names: ${speakerName ? `Speaker: ${speakerName}` : ''}${brideName ? `, Bride: ${brideName}` : ''}${groomName ? `, Groom: ${groomName}` : ''}`
        : '';
    const specialBitNote = specialBit
        ? `Special bit/gag to incorporate: ${specialBit}`
        : '';

    const prompt = `Write a wedding speech for a ${role.replace('_', ' ')}.

Context:
${namesNote}
- Speaker's relationship: ${relationship}
- Tone: ${tone}
- Target length: approximately ${targetWords} words (${lengthMinutes} minute speech)
${audienceNotes}
${boundaryNotes}

${anecdotes.length > 0 ? `Include these stories/memories:\n${anecdotes.map((a, i) => `${i + 1}. ${a}`).join('\n')}` : ''}

${specialBitNote ? `\nIMPORTANT - Special Performance Element:\n${specialBitNote}\n\nIncorporate this bit naturally into the speech flow. Write the speech to set up and accommodate this moment, with clear placement where this action should occur.` : ''}

Write a complete, polished wedding speech. ${speakerName ? `Use the speaker's name (${speakerName}) in the introduction.` : ''} ${brideName && groomName ? `Refer to the couple as ${brideName} and ${groomName} throughout.` : ''} Include an engaging opening, incorporate the stories naturally, and end with a meaningful toast.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert wedding speech writer. Write heartfelt, appropriate speeches that match the requested tone and length. Never include inappropriate content or mention topics the user has asked to avoid.',
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.7,
            max_tokens: Math.max(targetWords * 2, 1000),
        }),
    });

    if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
}

/**
 * Refine speech using OpenAI API
 */
async function refineWithLLM(
    content: string,
    action: RefineDraftRequest['action'],
    instructions?: string
): Promise<string> {
    const actionPrompts: Record<string, string> = {
        shorten: 'Make this speech more concise while keeping the key moments and emotional impact.',
        lengthen: 'Expand this speech with more detail and emotional depth.',
        add_humor: 'Add appropriate, wedding-friendly humor to this speech.',
        more_heartfelt: 'Make this speech more emotionally touching and sincere.',
        more_formal: 'Adjust the tone to be more formal and elegant.',
        less_formal: 'Make the tone more casual and conversational.',
        regenerate: 'Rewrite this speech with a fresh approach while keeping the same information.',
    };

    const prompt = `${actionPrompts[action] || 'Improve this speech.'}

${instructions ? `Additional instructions: ${instructions}` : ''}

Current speech:
${content}

Provide the refined speech only, no explanations.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert wedding speech editor. Refine speeches as requested while maintaining appropriateness for a wedding audience.',
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.7,
        }),
    });

    if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || content;
}

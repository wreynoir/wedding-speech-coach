/**
 * Template-based speech generation for deterministic fallback
 * When no LLM API key is available, these templates produce consistent output
 */

import type { GenerateDraftRequest, RefineDraftRequest } from './validation';

// Role-specific opening lines
const ROLE_OPENINGS: Record<string, string> = {
    best_man: "Ladies and gentlemen, for those who don't know me, I'm honored to stand here today as the best man.",
    maid_of_honor: "Hello everyone, I'm so grateful to be here today as the maid of honor.",
    parent: "As a parent, watching your child find their soulmate is one of life's greatest joys.",
    other: "Thank you for allowing me to share a few words on this beautiful day.",
};

// Tone-specific phrases to weave in
const TONE_PHRASES: Record<string, string[]> = {
    heartfelt: [
        "From the bottom of my heart,",
        "What truly moves me is",
        "The love between them is something special.",
        "I've watched their love story unfold with such admiration.",
    ],
    funny: [
        "Now, I promised I wouldn't tell any embarrassing stories... so here are three.",
        "I should warn you, this speech was written with the help of coffee and desperation.",
        "Don't worry, I'll keep this shorter than the open bar line.",
        "I was told to be brief, but where's the fun in that?",
    ],
    balanced: [
        "While we're here to celebrate,",
        "On a more serious note,",
        "But jokes aside,",
        "What I've always admired about them is",
    ],
    formal: [
        "It is my distinct privilege to address you today.",
        "On this momentous occasion,",
        "I would like to express my sincere gratitude.",
        "May this union be blessed with prosperity and happiness.",
    ],
};

// Audience-appropriate closings
const CLOSINGS = {
    standard: "Ladies and gentlemen, please raise your glasses to the happy couple. Here's to a lifetime of love, laughter, and happiness together. Cheers!",
    with_kids: "To the happy couple! May your home be filled with as much joy as it is today. Cheers, everyone!",
    formal: "I invite you all to join me in wishing the newlyweds a lifetime of prosperity, health, and enduring love. Please raise your glasses.",
};

/**
 * Generate a speech from templates (deterministic fallback)
 */
export function generateTemplatedSpeech(params: GenerateDraftRequest): string {
    const { role, speakerName, brideName, groomName, relationship, anecdotes = [], specialBit, tone, lengthMinutes, audience = [], boundaries } = params;

    const sections: string[] = [];

    // Opening based on role
    let opening = ROLE_OPENINGS[role] || ROLE_OPENINGS.other;
    // Replace generic "I'm" with speaker's name if provided
    if (speakerName) {
        opening = opening.replace("I'm", `I'm ${speakerName}, and I'm`);
    }
    sections.push(opening);

    // Relationship context
    sections.push(`\n\n${relationship}`);

    // Tone-appropriate transition
    const tonePhrase = TONE_PHRASES[tone] || TONE_PHRASES.balanced;
    sections.push(`\n\n${tonePhrase[0]}`);

    // Include anecdotes
    if (anecdotes.length > 0) {
        const coupleRef = brideName && groomName ? `${brideName} and ${groomName}` : "them";
        sections.push(`\n\nLet me share a story that captures who ${coupleRef === "them" ? "they" : coupleRef} really are.`);
        anecdotes.forEach((anecdote, index) => {
            sections.push(`\n\n${anecdote}`);
            if (index < anecdotes.length - 1 && tonePhrase[index + 1]) {
                sections.push(` ${tonePhrase[index + 1]}`);
            }
        });
    }

    // Include special bit/gag if provided
    if (specialBit) {
        sections.push(`\n\n${specialBit}`);
    }

    // Add more content based on length
    if (lengthMinutes >= 3) {
        sections.push(`\n\n${tonePhrase[2] || "What stands out most to me is their commitment to each other."}`);
        sections.push(" Their relationship reminds us all what true partnership looks like.");
    }

    if (lengthMinutes >= 5) {
        sections.push(`\n\n${tonePhrase[3] || "As they embark on this new chapter together,"}`);
        sections.push(" I know they will face every challenge hand in hand, and celebrate every victory together.");
        sections.push("\n\nTo the families joining together today, thank you for raising such wonderful people.");
    }

    // Closing based on audience
    let closing = CLOSINGS.standard;
    if (audience.includes('kids_present')) {
        closing = CLOSINGS.with_kids;
    } else if (tone === 'formal' || audience.includes('work_colleagues')) {
        closing = CLOSINGS.formal;
    }
    sections.push(`\n\n${closing}`);

    // Note: Template mode uses pre-written safe content, so boundaries parameter
    // is acknowledged but not actively enforced. Templates avoid controversial
    // topics by default.
    void boundaries; // Acknowledge unused parameter

    return sections.join('');
}

/**
 * Refinement transformations (deterministic)
 */
const REFINEMENT_TRANSFORMS: Record<string, (content: string) => string> = {
    shorten: (content) => {
        // Remove middle paragraphs, keep intro and closing
        const paragraphs = content.split('\n\n').filter(p => p.trim());
        if (paragraphs.length <= 3) return content;
        return [paragraphs[0], paragraphs[1], paragraphs[paragraphs.length - 1]].join('\n\n');
    },

    lengthen: (content) => {
        // Add elaboration paragraph
        const addition = "\n\nTheir love story is a reminder to all of us about what truly matters in life. The way they look at each other, the small gestures of care, the unwavering support—these are the building blocks of a love that will last a lifetime.";
        const paragraphs = content.split('\n\n');
        paragraphs.splice(-1, 0, addition.trim());
        return paragraphs.join('\n\n');
    },

    add_humor: (content) => {
        // Insert a light joke after the first paragraph
        const joke = "\n\nNow, I should mention that I was specifically asked to keep this speech short and appropriate. One out of two isn't bad, right?";
        const paragraphs = content.split('\n\n');
        paragraphs.splice(1, 0, joke.trim());
        return paragraphs.join('\n\n');
    },

    more_heartfelt: (content) => {
        // Add emotional segment
        const heartfelt = "\n\nSeeing the two of you together fills my heart with so much joy. You've shown us all what it means to love selflessly and completely.";
        const paragraphs = content.split('\n\n');
        paragraphs.splice(-1, 0, heartfelt.trim());
        return paragraphs.join('\n\n');
    },

    more_formal: (content) => {
        // Replace casual language with formal alternatives
        return content
            .replace(/\bHere's to\b/g, "I propose a toast to")
            .replace(/\bCheers!/g, "May they be blessed.")
            .replace(/\bguys\b/g, "everyone")
            .replace(/\bkids\b/g, "children");
    },

    less_formal: (content) => {
        // Replace formal language with casual alternatives
        return content
            .replace(/\bI propose a toast to\b/g, "Here's to")
            .replace(/\bdistinct privilege\b/g, "honor")
            .replace(/\bmomentous occasion\b/g, "special day")
            .replace(/\bprosperity\b/g, "happiness");
    },

    regenerate: (content) => {
        // Return a variant by restructuring
        const paragraphs = content.split('\n\n').filter(p => p.trim());
        if (paragraphs.length <= 2) return content;
        // Swap middle sections for a different feel
        const mid = Math.floor(paragraphs.length / 2);
        [paragraphs[mid - 1], paragraphs[mid]] = [paragraphs[mid], paragraphs[mid - 1]];
        return paragraphs.join('\n\n');
    },
};

/**
 * Refine a speech using templates (deterministic fallback)
 */
export function refineTemplatedSpeech(
    content: string,
    action: RefineDraftRequest['action'],
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _instructions?: string
): string {
    const transform = REFINEMENT_TRANSFORMS[action];
    if (!transform) {
        return content; // Unknown action, return unchanged
    }
    return transform(content);
}

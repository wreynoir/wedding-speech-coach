'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { components } from '@/lib/api/schema';
import { api } from '@/lib/api/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { Checkbox } from '@/components/ui/Checkbox';
import { Slider } from '@/components/ui/Slider';
import { ProgressBar } from '@/components/ui/ProgressBar';

// --- Types & Schemas ---

type SpeakerRole = components['schemas']['SpeakerRole'];
type ToneType = components['schemas']['ToneType'];
type AudienceType = components['schemas']['AudienceType'];
type GenerateDraftRequest = components['schemas']['GenerateDraftRequest'];

// Zod Schema for validation
const wizardSchema = z.object({
    role: z.enum(['best_man', 'maid_of_honor', 'parent', 'other'] as const, {
        errorMap: () => ({ message: 'Please select a role' }),
    }),
    speakerName: z.string().min(1, 'Please enter your name').max(100),
    brideName: z.string().min(1, 'Please enter the bride\'s name').max(100),
    groomName: z.string().min(1, 'Please enter the groom\'s name').max(100),
    relationship: z.string().min(10, 'Please add at least 10 characters').max(1000),
    anecdotes: z.array(z.string().min(1, "Anecdote cannot be empty")).min(1, "Please add at least one anecdote").max(5),
    specialBit: z.string().max(1000).optional(),
    tone: z.enum(['heartfelt', 'funny', 'balanced', 'formal'] as const, {
        errorMap: () => ({ message: 'Please select a tone' }),
    }),
    lengthMinutes: z.number().min(1).max(10),
    audience: z.array(z.enum(['kids_present', 'elders_present', 'work_colleagues'] as const)),
    boundaries: z.string().max(500).optional(),
});

type WizardState = z.infer<typeof wizardSchema>;

const INITIAL_STATE: WizardState = {
    role: 'best_man',
    speakerName: '',
    brideName: '',
    groomName: '',
    relationship: '',
    anecdotes: [''],
    specialBit: '',
    tone: 'balanced',
    lengthMinutes: 3,
    audience: [],
    boundaries: '',
};

// --- Constants ---

const TOTAL_STEPS = 9;

// --- Component ---

export default function WizardPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<WizardState>(INITIAL_STATE);
    const [isLoaded, setIsLoaded] = useState(false);
    const [errors, setErrors] = useState<Partial<Record<keyof WizardState, string>>>({});
    const [isGenerating, setIsGenerating] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Load from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('wedding-speech-wizard');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.currentStep) setStep(parsed.currentStep);
                if (parsed.formData) setFormData(parsed.formData);
            } catch (e) {
                console.error("Failed to load saved wizard state", e);
            }
        }
        setIsLoaded(true);
    }, []);

    // Save to localStorage on change
    useEffect(() => {
        if (!isLoaded) return;
        localStorage.setItem('wedding-speech-wizard', JSON.stringify({
            currentStep: step,
            formData: formData
        }));
    }, [step, formData, isLoaded]);

    const updateField = <K extends keyof WizardState>(field: K, value: WizardState[K]) => {
        setFormData(prev => {
            const updated = { ...prev, [field]: value };

            // Set recommended length when role changes
            if (field === 'role') {
                const recommendedLengths: Record<string, number> = {
                    'best_man': 5,
                    'maid_of_honor': 5,
                    'parent': 4,
                    'other': 3
                };
                updated.lengthMinutes = recommendedLengths[value as string] || 3;
            }

            return updated;
        });

        // Clear error for this field
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    const validateStep = (currentStep: number): boolean => {
        try {
            if (currentStep === 1) wizardSchema.pick({ role: true }).parse({ role: formData.role });
            if (currentStep === 2) wizardSchema.pick({ speakerName: true, brideName: true, groomName: true }).parse({
                speakerName: formData.speakerName,
                brideName: formData.brideName,
                groomName: formData.groomName
            });
            if (currentStep === 3) wizardSchema.pick({ relationship: true }).parse({ relationship: formData.relationship });
            if (currentStep === 4) wizardSchema.pick({ anecdotes: true }).parse({ anecdotes: formData.anecdotes.filter(a => a.trim().length > 0) });
            // Step 5 (specialBit) is optional, no validation needed
            if (currentStep === 6) wizardSchema.pick({ tone: true }).parse({ tone: formData.tone });
            if (currentStep === 7) wizardSchema.pick({ lengthMinutes: true }).parse({ lengthMinutes: formData.lengthMinutes });
            // Steps 8 and 9 are optional/have safe defaults in schema (audience array, boundaries optional)
            return true;
        } catch (error) {
            if (error instanceof z.ZodError) {
                const fieldErrors: Record<string, string> = {};
                error.errors.forEach(err => {
                    fieldErrors[err.path[0]] = err.message;
                });
                setErrors(fieldErrors);
            }
            return false;
        }
    };

    const handleNext = () => {
        if (validateStep(step)) {
            setStep(prev => Math.min(prev + 1, TOTAL_STEPS));
        }
    };

    const handleBack = () => {
        setStep(prev => Math.max(prev - 1, 1));
    };

    const handleGenerate = async () => {
        if (!validateStep(step)) return;

        setIsGenerating(true);
        setSubmitError(null);

        try {
            // Clean up anecdotes (remove empty ones)
            const cleanAnecdotes = formData.anecdotes.filter(a => a.trim().length > 0);

            const payload: GenerateDraftRequest = {
                ...formData,
                anecdotes: cleanAnecdotes.length > 0 ? cleanAnecdotes : ["General well wishes"], // Fallback if user cleared all
            };

            const { data, error } = await api.POST('/drafts/generate', {
                body: payload,
            });

            if (error) {
                setSubmitError(error.error?.message || "Failed to generate draft");
                return;
            }

            if (data) {
                // Save draft to localStorage
                localStorage.setItem('wedding-speech-draft', JSON.stringify(data));
                // Clear wizard progress after successful generation? Maybe keep it for reference?
                // For now, let's keep it but mark complete.
                router.push('/editor');
            }
        } catch (err) {
            console.error(err);
            setSubmitError("An unexpected error occurred. Please check your connection.");
        } finally {
            setIsGenerating(false);
        }
    };

    if (!isLoaded) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    {/* Header */}
                    <div className="bg-indigo-600 px-6 py-4">
                        <h1 className="text-xl font-bold text-white text-center">Speech Wizard</h1>
                    </div>

                    {/* Progress */}
                    <div className="px-8 pt-6">
                        <ProgressBar currentStep={step} totalSteps={TOTAL_STEPS} />
                    </div>

                    {/* Content */}
                    <div className="p-8 min-h-[400px]">
                        {/* Step 1: Role */}
                        {step === 1 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">What is your role?</h2>
                                <RadioGroup
                                    name="role"
                                    value={formData.role}
                                    onChange={(val) => updateField('role', val as SpeakerRole)}
                                    options={[
                                        { id: 'best_man', value: 'best_man', label: 'Best Man' },
                                        { id: 'maid_of_honor', value: 'maid_of_honor', label: 'Maid of Honor' },
                                        { id: 'parent', value: 'parent', label: 'Parent' },
                                        { id: 'other', value: 'other', label: 'Other' },
                                    ]}
                                    error={errors.role}
                                />
                            </div>
                        )}

                        {/* Step 2: Names */}
                        {step === 2 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">Who&apos;s who?</h2>
                                <p className="text-gray-600">Help us personalize your speech with the right names.</p>
                                <Input
                                    label="Your Name"
                                    value={formData.speakerName}
                                    onChange={(e) => updateField('speakerName', e.target.value)}
                                    placeholder="John Smith"
                                    error={errors.speakerName}
                                />
                                <Input
                                    label="Bride's Name"
                                    value={formData.brideName}
                                    onChange={(e) => updateField('brideName', e.target.value)}
                                    placeholder="Emily"
                                    error={errors.brideName}
                                />
                                <Input
                                    label="Groom's Name"
                                    value={formData.groomName}
                                    onChange={(e) => updateField('groomName', e.target.value)}
                                    placeholder="Michael"
                                    error={errors.groomName}
                                />
                            </div>
                        )}

                        {/* Step 3: Relationship */}
                        {step === 3 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">What is your relationship?</h2>
                                <p className="text-gray-600">Tell us how you know the couple. How long have you known them?</p>
                                <Textarea
                                    value={formData.relationship}
                                    onChange={(e) => updateField('relationship', e.target.value)}
                                    placeholder="I've known the groom since we were 5..."
                                    rows={6}
                                    error={errors.relationship}
                                />
                            </div>
                        )}

                        {/* Step 4: Anecdotes */}
                        {step === 4 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">Share some memories</h2>
                                <p className="text-gray-600">Add 1-3 stories that capture their personality.</p>
                                {formData.anecdotes.map((anecdote, index) => (
                                    <div key={index} className="relative">
                                        <Textarea
                                            label={`Memory ${index + 1}`}
                                            value={anecdote}
                                            onChange={(e) => {
                                                const newAnecdotes = [...formData.anecdotes];
                                                newAnecdotes[index] = e.target.value;
                                                updateField('anecdotes', newAnecdotes);
                                            }}
                                            placeholder="Remember when..."
                                            rows={3}
                                        />
                                        {formData.anecdotes.length > 1 && (
                                            <button
                                                onClick={() => {
                                                    const newAnecdotes = formData.anecdotes.filter((_, i) => i !== index);
                                                    updateField('anecdotes', newAnecdotes);
                                                }}
                                                className="absolute top-0 right-0 text-red-500 text-sm hover:text-red-700"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                ))}
                                {formData.anecdotes.length < 3 && (
                                    <Button
                                        variant="ghost"
                                        onClick={() => updateField('anecdotes', [...formData.anecdotes, ''])}
                                        className="w-full border-dashed border-2 border-gray-300"
                                    >
                                        + Add Another Memory
                                    </Button>
                                )}
                                {errors.anecdotes && <p className="text-sm text-red-500">{errors.anecdotes}</p>}
                            </div>
                        )}

                        {/* Step 5: Special Bit/Gag */}
                        {step === 5 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">Got a special bit or gag?</h2>
                                <p className="text-gray-600">Do you have a prop, joke, or special moment planned? Describe it here so we can incorporate it into your speech. (Optional)</p>
                                <Textarea
                                    value={formData.specialBit || ''}
                                    onChange={(e) => updateField('specialBit', e.target.value)}
                                    placeholder="For example: I'll pull out a long scroll from my pocket listing all his 'bad habits' as a joke before setting it aside..."
                                    rows={6}
                                />
                                <p className="text-xs text-gray-500">Skip this step if you don&apos;t have anything specific in mind.</p>
                            </div>
                        )}

                        {/* Step 6: Tone */}
                        {step === 6 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">Choose the vibe</h2>
                                <RadioGroup
                                    name="tone"
                                    value={formData.tone}
                                    onChange={(val) => updateField('tone', val as ToneType)}
                                    options={[
                                        { id: 'heartfelt', value: 'heartfelt', label: 'Heartfelt', description: 'Warm, emotional, and sincere.' },
                                        { id: 'funny', value: 'funny', label: 'Funny', description: 'Lighthearted, full of jokes and roasting.' },
                                        { id: 'balanced', value: 'balanced', label: 'Balanced', description: 'Mix of humor and sentiment (Recommended).' },
                                        { id: 'formal', value: 'formal', label: 'Formal', description: 'Traditional and respectful.' },
                                    ]}
                                    error={errors.tone}
                                />
                            </div>
                        )}

                        {/* Step 7: Length */}
                        {step === 7 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">Target Length</h2>
                                <p className="text-gray-600">How long do you want to speak?</p>
                                {(() => {
                                    const recommendedLengths: Record<string, number> = {
                                        'best_man': 5,
                                        'maid_of_honor': 5,
                                        'parent': 4,
                                        'other': 3
                                    };
                                    const recommended = recommendedLengths[formData.role] || 3;
                                    return (
                                        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-4">
                                            <p className="text-sm text-indigo-900">
                                                <span className="font-semibold">Recommended for {formData.role === 'best_man' ? 'Best Man' : formData.role === 'maid_of_honor' ? 'Maid of Honor' : formData.role === 'parent' ? 'Parent' : 'Other'}:</span> {recommended} minutes
                                            </p>
                                        </div>
                                    );
                                })()}
                                <div className="py-4">
                                    <Slider
                                        min={1}
                                        max={10}
                                        step={1}
                                        value={formData.lengthMinutes}
                                        onChange={(e) => updateField('lengthMinutes', parseInt(e.target.value))}
                                        valueLabels={{ 1: '1 min', 3: '3 mins', 5: '5 mins', 10: '10 mins' }}
                                    />
                                    <div className="text-center mt-4 text-2xl font-bold text-indigo-600">
                                        {formData.lengthMinutes} minutes
                                    </div>
                                    <p className="text-center text-sm text-gray-500">Approx. {formData.lengthMinutes * 150} words</p>
                                </div>
                            </div>
                        )}

                        {/* Step 8: Audience */}
                        {step === 8 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">Who is in the room?</h2>
                                <p className="text-gray-600">We&apos;ll adjust the content to be appropriate.</p>
                                <div className="space-y-4">
                                    {[
                                        { id: 'kids_present', label: 'Kids Present' },
                                        { id: 'elders_present', label: 'Elders / Grandparents Present' },
                                        { id: 'work_colleagues', label: 'Work Colleagues Present' },
                                    ].map((opt) => (
                                        <Checkbox
                                            key={opt.id}
                                            label={opt.label}
                                            checked={formData.audience.includes(opt.id as AudienceType)}
                                            onChange={(e) => {
                                                const val = opt.id as AudienceType;
                                                if (e.target.checked) {
                                                    updateField('audience', [...formData.audience, val]);
                                                } else {
                                                    updateField('audience', formData.audience.filter(a => a !== val));
                                                }
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Step 9: Boundaries */}
                        {step === 9 && (
                            <div className="space-y-6">
                                <h2 className="text-2xl font-bold text-gray-900">Any boundaries?</h2>
                                <p className="text-gray-600">Anything we should definitely NOT mention?</p>
                                <Textarea
                                    value={formData.boundaries || ''}
                                    onChange={(e) => updateField('boundaries', e.target.value)}
                                    placeholder="Don&apos;t mention the ex-boyfriend..."
                                    rows={4}
                                />
                            </div>
                        )}

                        {submitError && (
                            <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-md">
                                {submitError}
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="bg-gray-50 px-8 py-6 flex justify-between items-center border-t border-gray-100">
                        <Button
                            variant="ghost"
                            onClick={handleBack}
                            className={step === 1 ? 'invisible' : ''}
                            disabled={isGenerating}
                        >
                            Back
                        </Button>

                        {step < TOTAL_STEPS ? (
                            <Button onClick={handleNext}>Next</Button>
                        ) : (
                            <Button
                                onClick={handleGenerate}
                                isLoading={isGenerating}
                                className="bg-green-600 hover:bg-green-700 focus:ring-green-500"
                            >
                                Generate Draft
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

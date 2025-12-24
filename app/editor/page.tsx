'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { components } from '@/lib/api/schema';
import { api } from '@/lib/api/client';
import { Button } from '@/components/ui/Button';

type DraftResponse = components['schemas']['DraftResponse'];
type RefineAction = components['schemas']['RefineAction'];

export default function EditorPage() {
    const router = useRouter();
    const [draft, setDraft] = useState<DraftResponse | null>(null);
    const [content, setContent] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isRefining, setIsRefining] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    /* eslint-disable @typescript-eslint/no-unused-vars */
    const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

    // Load draft from localStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('wedding-speech-draft');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setDraft(parsed);
                setContent(parsed.content);
            } catch (e) {
                console.error("Failed to parse draft", e);
            }
        }
        setIsLoading(false);
    }, []);

    // Sync manual edits back to draft object in memory (and optionally localstorage if we wanted auto-save of edits)
    const handleContentChange = (val: string) => {
        setContent(val);
    };

    const handleRefine = async (action: RefineAction, instructions?: string) => {
        if (!draft) return;

        setIsRefining(true);
        // Stop speaking if refining
        if (isPlaying) stopSpeaking();

        // Optimistic UI or just loader? Loader.

        try {
            const { data, error } = await api.POST('/drafts/refine', {
                body: {
                    draftId: draft.draftId,
                    currentContent: content,
                    action,
                    instructions
                }
            });

            if (error) {
                alert("Failed to refine: " + (error.error?.message || "Unknown error"));
                return;
            }

            if (data) {
                setDraft(data);
                setContent(data.content);
                // Update local storage so if they refresh they see new version
                localStorage.setItem('wedding-speech-draft', JSON.stringify(data));
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred during refinement.");
        } finally {
            setIsRefining(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(content).then(() => {
            alert("Copied to clipboard!");
        });
    };

    // TTS Actions
    const startSpeaking = () => {
        if (!content) return;

        // Cancel any existing speak
        window.speechSynthesis.cancel();

        const newUtterance = new SpeechSynthesisUtterance(content);
        newUtterance.onend = () => {
            setIsPlaying(false);
            setUtterance(null);
        };
        newUtterance.onerror = (e) => {
            console.error("TTS Error", e);
            setIsPlaying(false);
        };

        setUtterance(newUtterance);
        setIsPlaying(true);
        window.speechSynthesis.speak(newUtterance);
    };

    const stopSpeaking = () => {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        setUtterance(null);
    };

    if (isLoading) return <div className="p-8 text-center">Loading editor...</div>;

    if (!draft) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">No Draft Found</h1>
                <p className="text-gray-600 mb-8">It seems you haven&apos;t generated a speech yet.</p>
                <Button onClick={() => router.push('/wizard')}>Go to Wizard</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white flex flex-col">
            {/* Toolbar */}
            <div className="border-b border-gray-200 bg-white sticky top-16 z-10 px-4 py-3 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-700">Editing Speech</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 mr-2">
                        {content.split(/\s+/).filter(w => w.length > 0).length} words
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => router.push('/')}>
                        Save & Exit
                    </Button>
                    <Button size="sm" variant="secondary" onClick={handleCopy}>
                        Copy Text
                    </Button>
                </div>
            </div>

            <main className="flex-grow container mx-auto max-w-4xl p-4 md:p-8 grid md:grid-cols-3 gap-6">
                {/* Editor Area */}
                <div className="md:col-span-2 flex flex-col gap-4">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-grow flex flex-col min-h-[500px]">
                        <textarea
                            className="flex-grow w-full p-6 resize-none focus:outline-none text-lg leading-relaxed text-gray-800 font-serif"
                            value={content}
                            onChange={(e) => handleContentChange(e.target.value)}
                            placeholder="Your speech will appear here..."
                        />
                    </div>
                </div>

                {/* Sidebar Actions */}
                <div className="flex flex-col gap-6">
                    {/* TTS Control */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">Practice</h3>
                        {isPlaying ? (
                            <Button onClick={stopSpeaking} className="w-full bg-red-100 text-red-700 hover:bg-red-200 border-red-200">
                                Stop Reading
                            </Button>
                        ) : (
                            <Button onClick={startSpeaking} className="w-full">
                                ▶️ Read Aloud
                            </Button>
                        )}
                    </div>

                    {/* AI Refine Tools */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3 uppercase tracking-wider">AI Refinement</h3>
                        <div className="flex flex-col gap-2">
                            <Button
                                variant="ghost"
                                className="justify-start bg-white border border-gray-200 hover:bg-indigo-50"
                                onClick={() => handleRefine('shorten')}
                                isLoading={isRefining}
                            >
                                ✂️ Make Shorter
                            </Button>
                            <Button
                                variant="ghost"
                                className="justify-start bg-white border border-gray-200 hover:bg-indigo-50"
                                onClick={() => handleRefine('add_humor', "Add a gentle joke")}
                                isLoading={isRefining}
                            >
                                😂 Add Humor
                            </Button>
                            <Button
                                variant="ghost"
                                className="justify-start bg-white border border-gray-200 hover:bg-indigo-50"
                                onClick={() => handleRefine('more_heartfelt')}
                                isLoading={isRefining}
                            >
                                ❤️ More Heartfelt
                            </Button>
                            <Button
                                variant="ghost"
                                className="justify-start bg-white border border-gray-200 hover:bg-indigo-50"
                                onClick={() => handleRefine('regenerate')}
                                isLoading={isRefining}
                            >
                                🔄 Regenerate All
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

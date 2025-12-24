'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

interface SavedSpeech {
    id: string;
    content: string;
    wordCount: number;
    estimatedMinutes: number;
    createdAt: string;
    lastModified: string;
}

export default function MySpeeches() {
    const router = useRouter();
    const [speeches, setSpeeches] = useState<SavedSpeech[]>([]);

    useEffect(() => {
        // Load all saved speeches from localStorage
        const loadSpeeches = () => {
            const savedSpeeches: SavedSpeech[] = [];

            // Get the current draft
            const draftStr = localStorage.getItem('wedding-speech-draft');
            const wizardStr = localStorage.getItem('wedding-speech-wizard');

            if (draftStr) {
                try {
                    const draft = JSON.parse(draftStr);
                    savedSpeeches.push({
                        id: draft.draftId || 'current',
                        content: draft.content || '',
                        wordCount: draft.wordCount || 0,
                        estimatedMinutes: draft.estimatedMinutes || 0,
                        createdAt: draft.createdAt || new Date().toISOString(),
                        lastModified: new Date().toISOString()
                    });
                } catch (e) {
                    console.error('Failed to parse draft', e);
                }
            }

            setSpeeches(savedSpeeches);
        };

        loadSpeeches();
    }, []);

    const handleViewSpeech = (speechId: string) => {
        router.push('/editor');
    };

    const handleDeleteSpeech = (speechId: string) => {
        if (confirm('Are you sure you want to delete this speech?')) {
            localStorage.removeItem('wedding-speech-draft');
            setSpeeches(speeches.filter(s => s.id !== speechId));
        }
    };

    const getPreview = (content: string, maxLength: number = 100) => {
        if (content.length <= maxLength) return content;
        return content.substring(0, maxLength) + '...';
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">My Speeches</h1>
                    <p className="text-gray-600">View and manage your saved wedding speeches.</p>
                </div>

                {/* Action Button */}
                <div className="mb-6">
                    <Button onClick={() => router.push('/wizard')}>
                        + Create New Speech
                    </Button>
                </div>

                {/* Speeches List */}
                {speeches.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                        <div className="text-6xl mb-4">📝</div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">No speeches yet</h2>
                        <p className="text-gray-600 mb-6">Get started by creating your first wedding speech.</p>
                        <Button onClick={() => router.push('/wizard')}>
                            Create Your First Speech
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {speeches.map((speech) => (
                            <div
                                key={speech.id}
                                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex-grow">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                            Wedding Speech Draft
                                        </h3>
                                        <div className="flex gap-4 text-sm text-gray-500">
                                            <span>{speech.wordCount} words</span>
                                            <span>~{speech.estimatedMinutes} min</span>
                                            <span>
                                                {new Date(speech.lastModified).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Preview */}
                                <p className="text-gray-700 mb-4 line-clamp-2">
                                    {getPreview(speech.content)}
                                </p>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        onClick={() => handleViewSpeech(speech.id)}
                                    >
                                        Edit Speech
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => handleDeleteSpeech(speech.id)}
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

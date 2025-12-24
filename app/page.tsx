'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';

export default function LandingPage() {
    const [hasDraft, setHasDraft] = useState(false);

    useEffect(() => {
        // Check if there is a saved draft or wizard progress
        const savedWizard = localStorage.getItem('wedding-speech-wizard');
        if (savedWizard) {
            try {
                const parsed = JSON.parse(savedWizard);
                // minimal check: if step > 1, assume they started
                if (parsed.currentStep > 1) {
                    setHasDraft(true);
                }
            } catch (e) {
                console.error('Failed to parse wizard state', e);
            }
        }
    }, []);

    return (
        <div className="flex flex-col min-h-screen bg-white">
            {/* Hero Section */}
            <main className="flex-grow">
                <section className="py-20 md:py-32 px-4 text-center max-w-4xl mx-auto bg-gradient-to-br from-indigo-50 via-white to-pink-50">
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 mb-6">
                        Write a <span className="text-indigo-600">Legendary</span><br />
                        Wedding Speech.
                    </h1>
                    <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                        Whether you&apos;re the Best Man, Maid of Honor, or a proud Parent.
                        Get a personalized, crowd-pleasing speech in minutes.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link href="/wizard">
                            <Button size="lg" className="h-12 px-8 text-lg w-full sm:w-auto">
                                {hasDraft ? 'Start New Speech' : 'Start Your Speech'}
                            </Button>
                        </Link>

                        {hasDraft && (
                            <Link href="/speeches">
                                <Button variant="secondary" className="h-12 px-8 text-lg w-full sm:w-auto">
                                    View My Speeches
                                </Button>
                            </Link>
                        )}
                    </div>
                </section>

                {/* How it Works Section */}
                <section id="how-it-works" className="py-20 bg-white">
                    <div className="container mx-auto px-4">
                        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">How it Works</h2>
                        <div className="max-w-3xl mx-auto space-y-8">
                            {/* Step 1 */}
                            <div className="flex gap-6 items-start">
                                <div className="flex-shrink-0 w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                                    1
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2 text-gray-900">Answer Simple Questions</h3>
                                    <p className="text-gray-700">
                                        Our guided wizard asks you about your relationship with the couple, memorable stories, and what you want to say.
                                    </p>
                                </div>
                            </div>

                            {/* Step 2 */}
                            <div className="flex gap-6 items-start">
                                <div className="flex-shrink-0 w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                                    2
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2 text-gray-900">AI Crafts Your Speech</h3>
                                    <p className="text-gray-700">
                                        Advanced AI transforms your answers into a well-structured, engaging speech with the perfect mix of humor and heart.
                                    </p>
                                </div>
                            </div>

                            {/* Step 3 */}
                            <div className="flex gap-6 items-start">
                                <div className="flex-shrink-0 w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
                                    3
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold mb-2 text-gray-900">Edit & Practice</h3>
                                    <p className="text-gray-700">
                                        Refine your speech in the editor and practice with text-to-speech to perfect your delivery before the big day.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="py-20 bg-gray-50">
                    <div className="container mx-auto px-4">
                        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">Why use Speech Coach?</h2>
                        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                            {/* Feature 1 */}
                            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-2xl mb-4">
                                    📝
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-gray-900">Guided Experience</h3>
                                <p className="text-gray-700">
                                    Don&apos;t start from a blank page. Answer simple questions and let our wizard structure your thoughts.
                                </p>
                            </div>

                            {/* Feature 2 */}
                            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                                <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center text-2xl mb-4">
                                    ✨
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-gray-900">AI Implementation</h3>
                                <p className="text-gray-700">
                                    Powered by advanced AI to strike the perfect balance of humor, sentiment, and flow.
                                </p>
                            </div>

                            {/* Feature 3 */}
                            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl mb-4">
                                    🗣️
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-gray-900">Practice Ready</h3>
                                <p className="text-gray-700">
                                    Listen to your speech with text-to-speech to nail the timing and delivery.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 py-12">
                <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
                    <p>© {new Date().getFullYear()} Wedding Speech Coach. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

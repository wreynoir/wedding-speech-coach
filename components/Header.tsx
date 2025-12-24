'use client';

import Link from 'next/link';

export function Header() {
    return (
        <header className="border-b border-gray-200/20 bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600 hover:text-indigo-700 transition-colors">
                    <span>🎙️</span>
                    <span>Speech Coach</span>
                </Link>
                <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-600">
                    <Link href="/speeches" className="hover:text-indigo-600 transition-colors">My Speeches</Link>
                    <Link href="/#features" className="hover:text-indigo-600 transition-colors">Features</Link>
                    <Link href="/#how-it-works" className="hover:text-indigo-600 transition-colors">How it Works</Link>
                </nav>
            </div>
        </header>
    );
}

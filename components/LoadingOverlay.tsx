'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingOverlay = () => {
    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f8f4e9]/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="flex flex-col items-center gap-6 p-8 bg-white rounded-2xl shadow-xl border border-[#8B7355]/10 max-w-md w-full mx-4">
                <div className="relative">
                    <div className="absolute inset-0 bg-[#212a3b]/10 rounded-full animate-ping" />
                    <Loader2 className="w-16 h-16 text-[#212a3b] animate-spin relative z-10" />
                </div>

                <div className="text-center space-y-2">
                    <h2 className="text-2xl font-serif font-bold text-[#212a3b]">Synthesizing Your Book</h2>
                    <p className="text-[#3d485e]">Our AI is processing the PDF and preparing your interactive voice experience. This may take a minute...</p>
                </div>

                <div className="w-full bg-[#f8f4e9] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#212a3b] h-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '40%' }} />
                </div>
            </div>

            <style jsx>{`
                @keyframes loading {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(250%); }
                }
            `}</style>
        </div>
    );
};

export default LoadingOverlay;

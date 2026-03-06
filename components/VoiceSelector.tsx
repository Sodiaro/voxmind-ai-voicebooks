'use client';

import React from 'react';
import { voiceOptions, voiceCategories } from '@/lib/constants';
import { VoiceSelectorProps } from '@/types';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const VoiceSelector = ({ value, onChange, disabled }: VoiceSelectorProps) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(voiceCategories).map(([category, voiceKeys]) => (
                <div key={category} className="space-y-3">
                    <h4 className="text-sm font-semibold text-[#8B7355] uppercase tracking-wider px-1">
                        {category} Voices
                    </h4>
                    <div className="space-y-2">
                        {voiceKeys.map((key) => {
                            const voice = voiceOptions[key as keyof typeof voiceOptions];
                            const isSelected = value === key;

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => onChange(key)}
                                    className={cn(
                                        "w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all border-2",
                                        isSelected
                                            ? "border-[#212a3b] bg-[#212a3b]/5 shadow-sm"
                                            : "border-transparent bg-white hover:bg-[#f8f4e9] border-[#8B7355]/5",
                                        disabled && "opacity-50 cursor-not-allowed"
                                    )}
                                >
                                    <div className={cn(
                                        "mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                                        isSelected ? "bg-[#212a3b] border-[#212a3b]" : "border-[#8B7355]/20"
                                    )}>
                                        {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <span className={cn(
                                                "font-bold truncate",
                                                isSelected ? "text-[#212a3b]" : "text-[#3d485e]"
                                            )}>
                                                {voice.name}
                                            </span>
                                        </div>
                                        <p className="text-xs text-[#3d485e]/70 line-clamp-2 leading-relaxed">
                                            {voice.description}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default VoiceSelector;

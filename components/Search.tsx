'use client';

import React from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';

const Search = () => {
    return (
        <div className="relative w-full max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B7355]/40" />
            <Input
                className="pl-10 bg-white/50 border-[#8B7355]/10 focus:bg-white transition-all rounded-xl"
                placeholder="Search your library..."
            />
        </div>
    );
};

export default Search;

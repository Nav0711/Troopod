"use client";

import React from 'react';
import { Globe } from 'lucide-react';

interface UrlInputProps {
  value: string;
  onChange: (url: string) => void;
}

export function UrlInput({ value, onChange }: UrlInputProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl blur opacity-0 group-hover:opacity-20 transition duration-500"></div>
        <div className="relative relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Globe className="text-blue-400 group-hover:text-blue-300 transition-colors" size={20} />
          </div>
          <input
            id="url"
            type="url"
            required
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Target Landing Page: https://example.com/landing"
            className="w-full pl-12 pr-4 py-4 rounded-xl border border-white/10 bg-[#0f172a]/80 backdrop-blur-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder-gray-500 shadow-xl transition-all font-medium"
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { motion } from 'framer-motion';
import { Loader2, Sparkles, ServerCog } from 'lucide-react';

export function LoadingSteps({ loading }: { loading: boolean }) {
  if (!loading) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 bg-white/[0.03] backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden relative"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 animate-pulse"></div>
      
      <div className="flex items-center gap-6">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-blue-500/30 border-t-blue-500 animate-spin"></div>
          <div className="absolute inset-0 flex flex-col justify-center items-center">
            <Sparkles className="text-blue-400 animate-pulse" size={16} />
          </div>
        </div>
        
        <div className="flex flex-col">
          <h4 className="text-lg font-bold text-white mb-1 tracking-tight">Agent Pipeline Activating</h4>
          <div className="h-6 overflow-hidden">
            <div className="animate-[slide-up_6s_infinite] flex flex-col gap-6 text-sm text-blue-300 font-medium">
              <div className="h-6 flex items-center gap-2"><ServerCog size={14} /> Agent 1: Analyzing Ad Visuals & Copy</div>
              <div className="h-6 flex items-center gap-2"><Globe size={14} /> Agent 2: Fetching Landing Page Content</div>
              <div className="h-6 flex items-center gap-2"><Sparkles size={14} /> Agent 3: Applying CRO Principles</div>
              <div className="h-6 flex items-center gap-2"><ServerCog size={14} /> Finalizing Personalized Output</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Just a quick stub to provide Globe if needed inside the animated block
import { Globe } from 'lucide-react';

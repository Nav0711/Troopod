"use client";

import { motion } from 'framer-motion';
import { Maximize2 } from 'lucide-react';

export function PreviewPane({ modifiedHtml, originalUrl }: { modifiedHtml: string, originalUrl: string }) {
  if (!modifiedHtml) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="flex flex-col xl:flex-row gap-8 mt-12 h-[800px]"
    >
      {/* Original Browser Window */}
      <div className="flex-1 flex flex-col border border-white/10 rounded-2xl overflow-hidden bg-[#1e1e1e] shadow-2xl relative group">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 pointer-events-none">
          <div className="bg-black/80 px-4 py-2 rounded-full text-white font-semibold flex items-center gap-2">
            <Maximize2 size={16} /> Interactive Preview
          </div>
        </div>
        <div className="bg-[#2d2d2d] p-3 border-b border-black/50 flex items-center gap-2 z-10">
          <div className="flex gap-1.5 px-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
            <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
          </div>
          <div className="flex-1 mx-4 bg-[#1e1e1e] text-gray-400 text-xs py-1 px-4 rounded text-center truncate">
            {originalUrl}
          </div>
        </div>
        <iframe
          src={originalUrl}
          className="w-full flex-grow border-0 bg-white"
          sandbox="allow-same-origin allow-scripts"
          title="Original Page Preview"
        />
      </div>

      {/* Personalized Browser Window */}
      <div className="flex-1 flex flex-col rounded-2xl overflow-hidden bg-[#1e1e1e] shadow-[0_0_50px_-12px_rgba(79,70,229,0.5)] relative border border-indigo-500/50">
        <div className="absolute -top-10 -left-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="bg-[#2d2d2d] p-3 border-b border-indigo-900/50 flex items-center gap-2 z-10">
          <div className="flex gap-1.5 px-2">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
            <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
          </div>
          <div className="flex-1 mx-4 bg-[#1e1e1e] border border-indigo-500/30 text-indigo-400 text-xs py-1 px-4 rounded text-center truncate flex justify-center items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Personalized Variant
          </div>
        </div>
        <iframe
          srcDoc={modifiedHtml}
          className="w-full flex-grow border-0 bg-white"
          sandbox="allow-same-origin allow-scripts"
          title="Personalized Page Preview"
        />
      </div>
    </motion.div>
  );
}

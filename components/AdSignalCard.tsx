"use client";

import { motion } from 'framer-motion';
import { Target, MessageSquare, Zap, Palette, Users } from 'lucide-react';

export function AdSignalCard({ signal }: { signal: any }) {
  if (!signal) return null;

  const items = [
    { icon: <MessageSquare size={16} />, label: "Headline", value: signal.headline },
    { icon: <Zap size={16} />, label: "Offer", value: signal.offer },
    { icon: <Target size={16} />, label: "CTA", value: signal.cta_text },
    { icon: <Palette size={16} />, label: "Tone", value: signal.tone }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-white/10 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>

      <div className="relative z-10 flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
        <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400">
          <Target size={20} />
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">Ad Context Extraction</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
        {items.map((item, i) => (
          <div key={i} className="group">
            <p className="text-gray-400 text-sm mb-1 flex items-center gap-2">
              <span className="text-indigo-400 opacity-70">{item.icon}</span> {item.label}
            </p>
            <p className="font-semibold text-gray-100 group-hover:text-blue-300 transition-colors">{item.value || 'N/A'}</p>
          </div>
        ))}
        <div className="sm:col-span-2 mt-2 pt-4 border-t border-white/5 group">
          <p className="text-gray-400 text-sm mb-1 flex items-center gap-2">
            <span className="text-indigo-400 opacity-70"><Users size={16} /></span> Target Audience
          </p>
          <p className="font-semibold text-gray-100 group-hover:text-blue-300 transition-colors leading-relaxed">{signal.target_audience || 'N/A'}</p>
        </div>
      </div>
    </motion.div>
  );
}

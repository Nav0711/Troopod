"use client";

import { motion } from 'framer-motion';
import { Download, Code } from 'lucide-react';

export function DownloadButton({ htmlContent }: { htmlContent: string }) {
  if (!htmlContent) return null;

  const handleDownload = () => {
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "personalized-landing-page.html";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col gap-4 mt-6"
    >
      <button
        onClick={handleDownload}
        className="group relative w-full flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-4 px-8 rounded-2xl shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] transition-all active:scale-[0.98] overflow-hidden"
      >
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
        <Download className="relative z-10 group-hover:-translate-y-1 transition-transform" />
        <span className="relative z-10">Export Personalized HTML</span>
      </button>

      <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
        <p className="text-gray-400 text-sm flex justify-center items-center gap-2">
          <Code size={16} /> Clean, vanilla HTML ready for deployment
        </p>
      </div>
    </motion.div>
  );
}

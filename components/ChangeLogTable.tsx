"use client";

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export function ChangeLogTable({ changeLog }: { changeLog: any[] }) {
  if (!changeLog || changeLog.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
    >
      <div className="flex items-center gap-3 p-6 border-b border-white/10 bg-gradient-to-r from-indigo-500/10 to-transparent">
        <Sparkles className="text-emerald-400 animate-pulse" size={24} />
        <h3 className="text-xl font-bold text-white tracking-tight">Applied CRO Modifications</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-white/5 text-gray-300 uppercase text-xs tracking-wider">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold">Element</th>
              <th scope="col" className="px-6 py-4 font-semibold">Original</th>
              <th scope="col" className="px-6 py-4 font-semibold">Personalized Update</th>
              <th scope="col" className="px-6 py-4 font-semibold text-indigo-300">CRO Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {changeLog.map((log, i) => (
              <motion.tr 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                key={i} 
                className="bg-white/[0.02] hover:bg-white/[0.06] transition-colors"
              >
                <td className="px-6 py-5 font-bold text-gray-200 whitespace-nowrap">
                  {log.element}
                </td>
                <td className="px-6 py-5 text-gray-400 line-clamp-3">
                  {log.original || '-'}
                </td>
                <td className="px-6 py-5 text-emerald-400 font-medium bg-emerald-400/5 line-clamp-3">
                  {log.updated || '-'}
                </td>
                <td className="px-6 py-5 italic text-indigo-300/80 leading-relaxed">
                  {log.reason}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

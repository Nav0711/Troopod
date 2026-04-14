"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Wand2, RefreshCcw } from "lucide-react";

import { AdUploader } from "@/components/AdUploader";
import { UrlInput } from "@/components/UrlInput";
import { LoadingSteps } from "@/components/LoadingSteps";
import { AdSignalCard } from "@/components/AdSignalCard";
import { ChangeLogTable } from "@/components/ChangeLogTable";
import { PreviewPane } from "@/components/PreviewPane";
import { DownloadButton } from "@/components/DownloadButton";

export default function Home() {
  const [landingPageUrl, setLandingPageUrl] = useState("");
  const [adImageBase64, setAdImageBase64] = useState<string | null>(null);
  const [adImageMimeType, setAdImageMimeType] = useState<string>("image/jpeg");
  const [manualHtml, setManualHtml] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [requiresManualHtml, setRequiresManualHtml] = useState(false);

  const handleImageChange = (base64: string, mimeType: string) => {
    setAdImageBase64(base64);
    setAdImageMimeType(mimeType);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!landingPageUrl && !requiresManualHtml) {
      setError("Please provide a landing page URL.");
      return;
    }
    if (!adImageBase64) {
      setError("Please provide an Ad Image.");
      return;
    }
    if (requiresManualHtml && !manualHtml) {
      setError("Please provide the manual HTML since fetching failed.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landingPageUrl,
          adImageBase64,
          adImageMimeType,
          manualHtml: requiresManualHtml ? manualHtml : undefined
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.requiresManualHtml) {
          setRequiresManualHtml(true);
        }
        throw new Error(data.error || "Failed to personalize page");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30 overflow-x-hidden relative font-[family-name:var(--font-geist-sans)]">
      {/* Background gradients */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/20 blur-[150px]"></div>
      </div>

      {/* Global CSS injected for specific complex keyframes */}
      <style dangerouslySetInnerHTML={{__html:`
        @keyframes slide-up {
          0%, 20% { transform: translateY(0); }
          25%, 45% { transform: translateY(-24px); }
          50%, 70% { transform: translateY(-48px); }
          75%, 95% { transform: translateY(-72px); }
          100% { transform: translateY(0); }
        }
      `}} />

      <div className="max-w-7xl mx-auto p-4 sm:p-8 relative z-10 space-y-12 pb-20 pt-10">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 max-w-3xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-medium text-sm tracking-wide mb-2">
            <Sparkles size={16} /> Beta Agent Platform
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
            AI <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Ad-to-Landing</span> Matcher
          </h1>
          <p className="text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Upload your ad creative, paste your URL, and watch our multi-agent pipeline instantly personalize the page using proven CRO principles.
          </p>
        </motion.div>
        
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              className="max-w-3xl mx-auto"
            >
              <form onSubmit={handleSubmit} className="space-y-8 bg-slate-900/50 backdrop-blur-xl p-8 rounded-[2rem] shadow-2xl border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                
                <div className="space-y-10 relative z-10">
                  <AdUploader onImageChange={handleImageChange} />
                  
                  <UrlInput value={landingPageUrl} onChange={setLandingPageUrl} />

                  {requiresManualHtml && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: 'auto' }} 
                      className="flex flex-col gap-3 p-5 bg-yellow-500/10 backdrop-blur-md border border-yellow-500/30 rounded-xl"
                    >
                      <label className="text-sm font-semibold text-yellow-300 flex items-center gap-2">
                        ⚠️ Target URL blocked the scraper. Paste your raw HTML:
                      </label>
                      <textarea
                        value={manualHtml}
                        onChange={(e) => setManualHtml(e.target.value)}
                        className="w-full h-48 p-4 rounded-lg border border-yellow-500/20 bg-slate-950/80 text-sm focus:ring-2 focus:ring-yellow-500/50 text-slate-300 font-mono"
                        placeholder="<!DOCTYPE html><html>..."
                        required
                      />
                    </motion.div>
                  )}
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="text-red-400 bg-red-500/10 px-4 py-3 rounded-xl border border-red-500/20 text-sm font-medium"
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <LoadingSteps loading={isLoading} />

                <button
                  type="submit"
                  disabled={isLoading || !adImageBase64 || (!landingPageUrl && !requiresManualHtml)}
                  className="group w-full relative flex justify-center items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-700 disabled:to-slate-800 disabled:text-slate-500 text-white font-bold text-lg py-5 px-8 rounded-2xl transition-all shadow-[0_0_30px_-10px_rgba(79,70,229,0.5)] disabled:shadow-none hover:shadow-[0_0_40px_-5px_rgba(79,70,229,0.7)] active:scale-[0.98]"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2"><Wand2 className="animate-spin" /> Orchestrating Agents...</span>
                  ) : (
                    <span className="flex items-center gap-2"><Sparkles /> Generate Personalized Page</span>
                  )}
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div 
              key="results"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex flex-col sm:flex-row justify-between items-center bg-white/5 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/20 blur-3xl"></div>
                <div className="relative z-10 flex items-center gap-4">
                  <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-400">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">Personalization Complete!</h2>
                    <p className="text-slate-400 text-sm">Review the variants and download your CRO optimized source.</p>
                  </div>
                </div>
                <button
                  onClick={() => setResult(null)}
                  className="mt-6 sm:mt-0 relative z-10 flex items-center gap-2 font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-600 px-6 py-3 rounded-xl transition-all shadow-md active:scale-95"
                >
                  <RefreshCcw size={16} /> New Personalization
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                  <AdSignalCard signal={result.adSignal} />
                  <DownloadButton htmlContent={result.modifiedHtml} />
                </div>
                
                <div className="lg:col-span-2">
                  <ChangeLogTable changeLog={result.changeLog} />
                </div>
              </div>

              <PreviewPane modifiedHtml={result.modifiedHtml} originalUrl={landingPageUrl} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

interface AdUploaderProps {
  onImageChange: (base64: string, mimeType: string) => void;
}

export function AdUploader({ onImageChange }: AdUploaderProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'link'>('upload');
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState<string>('');
  const [isUrlLoading, setIsUrlLoading] = useState<boolean>(false);

  const processImageFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB');
      return;
    }
    setError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      
      const mediaTypeMatch = result.match(/^data:(image\/(png|jpeg|jpg|webp|gif));base64,/);
      const mimeType = mediaTypeMatch ? mediaTypeMatch[1] : file.type || 'image/jpeg';
      const base64Data = result.replace(/^data:image\/(png|jpeg|jpg|webp|gif);base64,/, "");

      onImageChange(base64Data, mimeType);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
  };

  const handleUrlSubmit = async () => {
    if (!urlInput) return;
    try {
      setIsUrlLoading(true);
      setError(null);
      
      const res = await fetch(`/api/proxy-image?url=${encodeURIComponent(urlInput)}`);
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load image from URL');
      }

      const mimeType = data.mimeType;
      const base64Data = data.base64Data;
      
      setPreview(`data:${mimeType};base64,${base64Data}`);
      onImageChange(base64Data, mimeType);

    } catch (err: any) {
      setError('Could not load image: ' + err.message);
    } finally {
      setIsUrlLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-between items-center bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-1 w-max">
        <button 
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'upload' 
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <UploadCloud size={16} /> Upload Image
        </button>
        <button 
          type="button"
          onClick={() => setActiveTab('link')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
            activeTab === 'link' 
              ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' 
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <LinkIcon size={16} /> Image Link
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'upload' ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="border-2 border-dashed border-white/20 rounded-2xl p-8 flex flex-col justify-center items-center gap-4 bg-white/[0.02] hover:bg-white/[0.04] transition-colors relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="bg-white/10 p-4 rounded-full text-blue-400 border border-white/10 shadow-xl group-hover:scale-110 transition-transform">
              <UploadCloud size={32} />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-200">Drag & drop your ad creative here</p>
              <p className="text-xs text-gray-500 mt-1">Accepts JPG, PNG, WEBP (Max 5MB)</p>
            </div>
            <input 
              type="file" 
              accept="image/png, image/jpeg, image/webp, image/gif" 
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </motion.div>
        ) : (
          <motion.div
            key="link"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="flex gap-3"
          >
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <ImageIcon className="text-gray-400" size={18} />
              </div>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://upload.wikimedia.org/wikipedia/commons/b/b6/Image_created_with_a_mobile_phone.png"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder-gray-500 shadow-inner transition-all"
                disabled={isUrlLoading}
              />
            </div>
            <button
              type="button"
              onClick={handleUrlSubmit}
              disabled={isUrlLoading || !urlInput.trim()}
              className="px-6 py-3 bg-blue-600/90 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg shadow-blue-900/20 backdrop-blur-md transition-all active:scale-95 border border-white/10"
            >
              {isUrlLoading ? 'Loading...' : 'Load'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-red-400 text-sm font-medium">
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {preview && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-2 rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative group bg-black/40"
          >
            <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-gray-300 border border-white/10 z-10">
              Selected Ad Creative
            </div>
            <img src={preview} alt="Ad Preview" className="w-full max-h-64 object-contain opacity-90 group-hover:opacity-100 transition-opacity" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

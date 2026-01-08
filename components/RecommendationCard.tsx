
import React, { useState } from 'react';
import { Recommendation } from '../types';
import { visualizeLook } from '../services/geminiService';

interface RecommendationCardProps {
  rec: Recommendation;
  originalBase64: string | null;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ rec, originalBase64 }) => {
  const [visualizedImage, setVisualizedImage] = useState<string | null>(null);
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [vizError, setVizError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  const handleVisualize = async () => {
    if (!originalBase64) return;
    setIsVisualizing(true);
    setVizError(null);
    try {
      const promptText = `Outfit: ${rec.dress.styles} in ${rec.dress.colors}. Hairstyle: ${rec.hairstyle.cut} (${rec.hairstyle.styling}). Total Look.`;
      const result = await visualizeLook(originalBase64, promptText);
      setVisualizedImage(result);
    } catch (err: any) {
      console.error(err);
      setVizError("Visual generation unavailable. Please try again.");
    } finally {
      setIsVisualizing(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100 flex flex-col gap-10 hover:shadow-2xl transition-all duration-500 overflow-hidden group">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-50 pb-6">
        <div className="space-y-1">
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-indigo-500">Curated For</span>
          <h3 className="text-3xl font-serif font-bold text-gray-900 group-hover:text-black transition-colors">{rec.occasion}</h3>
        </div>
        <div className="flex gap-2">
           <span className="text-[10px] px-3 py-1 bg-gray-50 rounded-full text-gray-400 font-bold uppercase tracking-widest border border-gray-100">Stylist's Selection</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Visual Preview & Choices */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Virtual Try-On Section - Adjusted Aspect Ratio to 3:4 for Full Look */}
          <div className="relative aspect-[3/4] w-full bg-gray-50 rounded-3xl overflow-hidden border border-gray-100 group/viz shadow-inner">
            {visualizedImage ? (
              <div className="relative w-full h-full">
                <img 
                  src={showOriginal ? `data:image/jpeg;base64,${originalBase64}` : visualizedImage} 
                  alt="Visualized Look" 
                  className="w-full h-full object-cover animate-fade-in transition-all duration-500" 
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <button 
                    onMouseDown={() => setShowOriginal(true)}
                    onMouseUp={() => setShowOriginal(false)}
                    onMouseLeave={() => setShowOriginal(false)}
                    onTouchStart={() => setShowOriginal(true)}
                    onTouchEnd={() => setShowOriginal(false)}
                    className="bg-black/80 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-black transition-colors"
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    {showOriginal ? 'Showing Original' : 'Hold to compare'}
                  </button>
                </div>
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-md text-black px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-tighter">
                   {showOriginal ? 'Original Photo' : 'Full Complete Look'}
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover/viz:scale-110 transition-transform">
                  <svg className="w-8 h-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-900 mb-1">Complete Stylist Rendering</p>
                <p className="text-xs text-gray-400 mb-6">Visualizing Face + Hair + Outfit in one frame</p>
                <button 
                  onClick={handleVisualize}
                  disabled={isVisualizing || !originalBase64}
                  className="px-6 py-2.5 bg-black text-white text-xs font-bold rounded-full hover:bg-gray-800 transition-all shadow-lg hover:shadow-black/20 disabled:bg-gray-200"
                >
                  {isVisualizing ? 'Rendering Ensemble...' : 'Show Me the Full Look'}
                </button>
                {vizError && <p className="mt-3 text-[10px] text-red-500 font-medium">{vizError}</p>}
              </div>
            )}
            
            {isVisualizing && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 mt-6 animate-pulse">Designing Full Ensemble...</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.546c-.523 0-1.046.151-1.5.454a2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.704 2.704 0 00-3 0 2.704 2.704 0 01-3 0 2.701 2.701 0 00-1.5-.454M9 16v2m3-2v2m3-2v2M9 11V9a3 3 0 016 0v2m-6 0h6m-6 0a3 3 0 00-3 3v2h12v-2a3 3 0 00-3-3m-6 0h6" />
                  </svg>
                </div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-gray-900">Outfit Details</h4>
              </div>
              <div className="space-y-3 bg-gray-50/50 p-5 rounded-2xl border border-gray-50">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Ensemble</span>
                  <span className="text-sm text-gray-700 leading-snug">{rec.dress.styles}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Palette</span>
                  <span className="text-sm text-gray-700">{rec.dress.colors}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Fabric & Fit</span>
                  <span className="text-sm text-gray-700 italic">{rec.dress.fabric} · {rec.dress.fit}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 rounded-lg">
                  <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-gray-900">Hair Focus</h4>
              </div>
              <div className="space-y-3 bg-gray-50/50 p-5 rounded-2xl border border-gray-50">
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Cut & Length</span>
                  <span className="text-sm text-gray-700">{rec.hairstyle.cut} ({rec.hairstyle.length})</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Styling Goal</span>
                  <span className="text-sm text-gray-700">{rec.hairstyle.styling}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Reasoning & Grooming */}
        <div className="lg:col-span-5 flex flex-col gap-8 bg-gray-50/30 p-8 rounded-3xl border border-gray-100">
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500">Stylist's Reasoning</h4>
            <p className="text-sm text-gray-600 leading-relaxed font-medium">
              "{rec.rationale}"
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Essential Accents</h4>
            <div className="flex flex-wrap gap-2">
              {rec.accessories.map((acc, i) => (
                <span key={i} className="text-[10px] px-4 py-1.5 bg-black text-white rounded-full font-medium tracking-wide">
                  {acc}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-4 pt-6 border-t border-gray-100">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500">Grooming & Details</h4>
            <ul className="grid grid-cols-1 gap-3">
              {rec.groomingTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-3 text-xs text-gray-500 leading-snug">
                  <span className="flex-shrink-0 w-1 h-1 bg-indigo-400 rounded-full mt-1.5"></span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

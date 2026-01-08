
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { ImageUpload } from './components/ImageUpload';
import { RecommendationCard } from './components/RecommendationCard';
import { analyzeStyle } from './services/geminiService';
import { StyleAnalysis, AppState } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [result, setResult] = useState<StyleAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);

  const handleUpload = async (base64: string) => {
    setState(AppState.LOADING);
    setOriginalImage(base64);
    setError(null);
    try {
      const analysis = await analyzeStyle(base64);
      setResult(analysis);
      setState(AppState.RESULT);
      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Analysis failed. Please ensure the photo clearly shows your face and hair.');
      setState(AppState.ERROR);
    }
  };

  const reset = () => {
    setState(AppState.IDLE);
    setResult(null);
    setError(null);
    setOriginalImage(null);
  };

  return (
    <Layout>
      <div className="relative overflow-hidden bg-white py-20 lg:py-40">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-40">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-50 blur-[140px] rounded-full animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-50 blur-[140px] rounded-full"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 relative">
          <div className="text-center mb-20 space-y-6">
            <div className="inline-block px-4 py-1.5 bg-gray-50 border border-gray-100 rounded-full text-[10px] font-bold uppercase tracking-[0.4em] text-gray-500 mb-4">
              Intelligence in Fashion
            </div>
            <h1 className="text-6xl lg:text-8xl font-serif font-bold text-gray-900 leading-[1.1] tracking-tight">
              Personalized <br />
              <span className="italic font-light text-gray-400">Styling, Reimagined.</span>
            </h1>
            <p className="max-w-2xl mx-auto text-gray-500 text-lg lg:text-xl leading-relaxed font-light">
              LumiStyle analyzes your unique features—from face shape to hair texture—to curate a bespoke wardrobe guide for every moment of your life.
            </p>
          </div>

          <ImageUpload onUpload={handleUpload} isLoading={state === AppState.LOADING} />

          {state === AppState.ERROR && (
            <div className="mt-12 p-6 bg-red-50/50 border border-red-100 rounded-3xl text-red-700 text-center text-sm max-w-md mx-auto shadow-sm backdrop-blur-sm">
              <p className="font-semibold mb-2">Something went wrong</p>
              <p className="opacity-80">{error}</p>
              <button onClick={reset} className="mt-4 px-6 py-2 bg-red-100 rounded-full font-bold hover:bg-red-200 transition-colors">Try again</button>
            </div>
          )}
        </div>
      </div>

      {state === AppState.RESULT && result && (
        <section id="results-section" className="bg-gray-50 py-32 border-t border-gray-100">
          <div className="max-w-6xl mx-auto px-4">
            {/* Analysis Dashboard */}
            <div className="mb-24 space-y-12">
              <div className="text-center md:text-left space-y-2">
                <span className="text-[10px] uppercase tracking-[0.5em] font-bold text-indigo-500">Analysis Report</span>
                <h2 className="text-5xl font-serif font-bold text-gray-900">Your Style Identity</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Face Shape", value: result.userProfile.faceShape, icon: "👤" },
                  { label: "Color Palette", value: `${result.userProfile.skinTone} (${result.userProfile.undertone})`, icon: "🎨" },
                  { label: "Hair Texture", value: result.userProfile.hairTexture, icon: "✂️" },
                  { label: "Body Frame", value: result.userProfile.bodyFrame, icon: "📏" }
                ].map((item, i) => (
                  <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <span className="text-2xl mb-4 block">{item.icon}</span>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
                    <p className="text-lg font-bold text-gray-900 mt-1">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 items-center justify-center md:justify-start">
                 <span className="text-[10px] font-bold text-gray-400 uppercase mr-2 tracking-widest">Key Traits:</span>
                 {result.userProfile.notableFeatures.map((f, i) => (
                   <span key={i} className="px-4 py-2 bg-gray-900 text-white text-xs font-medium rounded-full shadow-sm">
                     {f}
                   </span>
                 ))}
              </div>
            </div>

            {/* Recommendations List */}
            <div className="space-y-16">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 pb-10">
                 <div className="space-y-2">
                    <h3 className="text-4xl font-serif font-bold text-gray-900">The Occasions</h3>
                    <p className="text-gray-500 font-light italic">Expertly curated looks for your schedule.</p>
                 </div>
                 <div className="text-right hidden md:block">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Showing {result.recommendations.length} Scenarios</p>
                 </div>
              </div>

              <div className="grid grid-cols-1 gap-12">
                {result.recommendations.map((rec, index) => (
                  <RecommendationCard key={index} rec={rec} originalBase64={originalImage} />
                ))}
              </div>
            </div>

            <div className="mt-32 text-center">
              <button 
                onClick={reset}
                className="group relative inline-flex items-center gap-4 px-12 py-5 bg-black text-white rounded-full font-bold overflow-hidden transition-all hover:pr-14"
              >
                <span className="relative z-10 uppercase tracking-widest text-sm">Analyze Another Profile</span>
                <svg className="w-5 h-5 relative z-10 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
                <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-black translate-y-full transition-transform group-hover:translate-y-0"></div>
              </button>
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
};

export default App;


import React, { useRef, useState } from 'react';

interface ImageUploadProps {
  onUpload: (base64: string) => void;
  isLoading: boolean;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onUpload, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPreview(base64);
        // Remove data:image/...;base64, prefix for Gemini
        const base64Clean = base64.split(',')[1];
        onUpload(base64Clean);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <div className={`relative group aspect-[3/4] rounded-2xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center transition-all ${!preview ? 'hover:border-black bg-white' : 'border-none overflow-hidden'}`}>
        {preview ? (
          <>
            <img src={preview} alt="User Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-white text-black px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-100 shadow-lg"
              >
                Change Photo
              </button>
            </div>
          </>
        ) : (
          <div className="text-center p-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-gray-200 transition-colors">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-900">Upload your photo</p>
            <p className="text-xs text-gray-500 mt-1">High quality, front-facing portrait works best</p>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition-colors shadow-md"
            >
              Browse Files
            </button>
          </div>
        )}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange}
          disabled={isLoading}
        />
        
        {isLoading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4">
            <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-lg font-serif italic text-black animate-pulse">Analyzing your features...</p>
            <p className="text-xs text-gray-500 mt-2 max-w-[200px]">Consulting our virtual style expert. Please wait a moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

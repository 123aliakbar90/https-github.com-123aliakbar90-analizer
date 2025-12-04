import React, { useState, useRef } from 'react';
import { InputMode, AnalysisResult, LoadingState } from './types';
import { analyzeProfileUrl, analyzeProfileImage } from './services/geminiService';
import AnalysisCard from './components/AnalysisCard';
import { 
  Search, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  Loader2, 
  AlertCircle,
  ScanEye
} from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<InputMode>(InputMode.URL);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('');
  const [loadingState, setLoadingState] = useState<LoadingState>({ isLoading: false, message: '' });
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUrlAnalysis = async () => {
    if (!inputText.trim()) {
      setError("Please enter a valid URL.");
      return;
    }

    setLoadingState({ isLoading: true, message: 'Scanning web for profile details...' });
    setError(null);
    setResult(null);

    try {
      const data = await analyzeProfileUrl(inputText);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to analyze URL.");
    } finally {
      setLoadingState({ isLoading: false, message: '' });
    }
  };

  const handleImageAnalysis = async () => {
    if (!selectedImage) {
      setError("Please select an image first.");
      return;
    }

    setLoadingState({ isLoading: true, message: 'Analyzing facial features and context...' });
    setError(null);
    setResult(null);

    try {
      // Remove data:image/png;base64, prefix for the API
      const base64Data = selectedImage.split(',')[1];
      const data = await analyzeProfileImage(base64Data, imageMimeType);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to analyze image.");
    } finally {
      setLoadingState({ isLoading: false, message: '' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        setError("Image size too large. Please upload an image under 4MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setImageMimeType(file.type);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 selection:bg-indigo-500 selection:text-white">
      
      {/* Header */}
      <div className="text-center mb-10 max-w-2xl">
        {/* Name Tag */}
        <div className="mb-6 flex justify-center">
          <span className="inline-block py-1.5 px-4 rounded-full bg-slate-800/80 border border-indigo-500/30 text-indigo-300 text-xs font-bold tracking-[0.2em] uppercase shadow-lg shadow-indigo-900/20 backdrop-blur-sm">
            Ali Akbar Businesswala
          </span>
        </div>

        <div className="inline-flex items-center justify-center p-3 bg-indigo-500/20 rounded-full mb-4 ring-1 ring-indigo-500/50">
          <ScanEye className="w-8 h-8 text-indigo-400" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
          Social Profile <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Scanner</span>
        </h1>
        <p className="text-slate-400 text-lg">
          Enter a link or upload a photo to get a quick AI-generated bio and summary using Gemini 2.5.
        </p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-xl rounded-2xl p-6 md:p-8 shadow-2xl">
        
        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900/50 rounded-xl mb-6">
          <button
            onClick={() => { setMode(InputMode.URL); setError(null); setResult(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
              mode === InputMode.URL
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            Profile URL
          </button>
          <button
            onClick={() => { setMode(InputMode.IMAGE); setError(null); setResult(null); }}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${
              mode === InputMode.IMAGE
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Profile Image
          </button>
        </div>

        {/* Input Area */}
        <div className="space-y-6">
          {mode === InputMode.URL ? (
            <div className="relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="https://linkedin.com/in/username..."
                className="w-full bg-slate-900 border border-slate-700 text-white px-5 py-4 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
              />
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                <LinkIcon className="w-5 h-5 text-slate-500" />
              </div>
            </div>
          ) : (
            <div className="w-full">
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-600 hover:border-indigo-500 hover:bg-slate-800/50 rounded-xl p-8 cursor-pointer transition-all flex flex-col items-center justify-center text-center group"
              >
                {selectedImage ? (
                  <div className="relative">
                     <img 
                      src={selectedImage} 
                      alt="Preview" 
                      className="h-48 w-48 object-cover rounded-full border-4 border-indigo-500 shadow-lg"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 rounded-full transition-opacity">
                      <p className="text-white font-medium">Change</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <ImageIcon className="w-8 h-8 text-indigo-400" />
                    </div>
                    <p className="text-white font-medium mb-1">Click to upload image</p>
                    <p className="text-sm text-slate-500">Supports JPG, PNG (Max 4MB)</p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={mode === InputMode.URL ? handleUrlAnalysis : handleImageAnalysis}
            disabled={loadingState.isLoading}
            className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loadingState.isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{loadingState.message}</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                <span>Analyze Profile</span>
              </>
            )}
          </button>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400 animate-fade-in">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}
        </div>
      </div>

      {/* Results Section */}
      <div className="w-full max-w-xl">
        <AnalysisCard result={result} />
      </div>

    </div>
  );
};

export default App;
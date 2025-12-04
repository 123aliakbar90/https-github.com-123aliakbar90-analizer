import React from 'react';
import { AnalysisResult } from '../types';
import { ExternalLink, User, Info, Briefcase } from 'lucide-react';

interface AnalysisCardProps {
  result: AnalysisResult | null;
}

const AnalysisCard: React.FC<AnalysisCardProps> = ({ result }) => {
  if (!result) return null;

  return (
    <div className="w-full bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-2xl mt-8 animate-fade-in-up">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center gap-2">
        <User className="text-white w-6 h-6" />
        <h2 className="text-xl font-bold text-white">Profile Insight</h2>
      </div>
      
      <div className="p-6 space-y-6">
        
        {/* Current Work Section */}
        <div className="flex items-start gap-3 bg-slate-700/30 p-4 rounded-lg border border-slate-700/50">
           <Briefcase className="w-6 h-6 text-cyan-400 mt-1 flex-shrink-0" />
           <div>
             <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-1">
               Current Occupation
             </h3>
             <p className="text-xl font-medium text-white">
               {result.currentWork}
             </p>
           </div>
        </div>

        {/* Bio Section */}
        <div className="flex items-start gap-3">
            <Info className="w-6 h-6 text-indigo-400 mt-1 flex-shrink-0" />
            <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Bio Summary
                </h3>
                <p className="text-lg text-slate-100 leading-relaxed">
                    {result.bio}
                </p>
            </div>
        </div>

        {/* Sources Section */}
        {result.sources && result.sources.length > 0 && (
          <div className="border-t border-slate-700 pt-5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
              Sources & Related Links
            </h3>
            <div className="grid gap-2">
              {result.sources.map((source, idx) => (
                <a
                  key={idx}
                  href={source.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between bg-slate-700 hover:bg-slate-600 p-3 rounded-lg transition-colors group"
                >
                  <span className="text-indigo-300 truncate font-medium max-w-[80%] text-sm">
                    {source.title}
                  </span>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisCard;
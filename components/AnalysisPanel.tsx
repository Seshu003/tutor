import React from 'react';
import { AnalysisResult } from '../types';
import { Icons } from './Icon';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface AnalysisPanelProps {
  result: AnalysisResult | null;
  isLoading: boolean;
  onAnalyze: () => void;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ result, isLoading, onAnalyze }) => {

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#4ade80'; // Green
    if (score >= 70) return '#facc15'; // Yellow
    return '#f87171'; // Red
  };

  const renderGauge = (score: number) => {
     const data = [
       { name: 'Score', value: score },
       { name: 'Remaining', value: 100 - score }
     ];
     const color = getScoreColor(score);

     return (
       <div className="relative flex flex-col items-center justify-center pt-6 pb-2">
         {/* Gauge Container */}
         <div className="w-[200px] h-[100px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="100%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={65}
                  outerRadius={85}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell key="score" fill={color} cornerRadius={5} />
                  <Cell key="rest" fill="#1f2937" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            {/* Centered Score Text */}
            <div className="absolute bottom-0 left-0 w-full flex flex-col items-center justify-end h-full pb-0 pointer-events-none">
               <span className="text-4xl font-bold text-white tracking-tighter leading-none" style={{ textShadow: `0 0 20px ${color}40` }}>
                 {score}
               </span>
               <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Quality</span>
            </div>
         </div>
       </div>
     );
  };

  if (!result && !isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#0d1117] border-l border-gray-800">
        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4 animate-pulse">
           <Icons.Zap className="text-blue-400" size={32} />
        </div>
        <h3 className="text-lg font-medium text-gray-200 mb-2">Ready to Analyze</h3>
        <p className="text-sm text-gray-500 mb-6 max-w-xs">
          Let the AI code tutor scan your code for bugs, quality issues, and optimizations.
        </p>
        <button
          onClick={onAnalyze}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md font-medium text-sm transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)] flex items-center gap-2"
        >
          <Icons.Play size={16} />
          <span>Run Analysis</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-full bg-[#0d1117] border-l border-gray-800 flex flex-col w-96 max-w-full">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-[#161b22]">
        <h2 className="font-semibold text-gray-200 flex items-center gap-2">
          <Icons.Zap className="text-yellow-400" size={16} />
          AI Tutor Report
        </h2>
        {isLoading ? (
          <div className="flex items-center gap-2 text-xs text-blue-400">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-ping" />
            Analyzing...
          </div>
        ) : (
          <button 
             onClick={onAnalyze}
             className="text-xs bg-blue-600/20 text-blue-400 px-2 py-1 rounded hover:bg-blue-600/30 transition-colors"
          >
            Re-run
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-gray-700">
        {isLoading ? (
           <div className="space-y-4 animate-pulse">
             <div className="h-32 bg-gray-800/50 rounded-xl"></div>
             <div className="h-20 bg-gray-800/50 rounded-xl"></div>
             <div className="h-40 bg-gray-800/50 rounded-xl"></div>
           </div>
        ) : result ? (
          <>
            {/* Score Section */}
            <div className="bg-[#161b22] rounded-xl p-4 border border-gray-800 shadow-sm relative overflow-hidden flex flex-col items-center">
              {renderGauge(result.qualityScore)}
              <div className="text-center px-4 pb-2 w-full">
                 <p className="text-sm text-gray-400 italic leading-relaxed border-t border-gray-800 pt-3 mt-1">
                   "{result.summary}"
                 </p>
              </div>
            </div>

            {/* Issues Section */}
            <div>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Detected Issues</span>
                <span className="bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full text-[10px]">{result.issues.length}</span>
              </h3>
              
              <div className="space-y-3">
                {result.issues.length === 0 ? (
                  <div className="text-center p-6 border border-dashed border-gray-800 rounded-lg">
                    <Icons.Check className="text-green-500 mx-auto mb-2" size={24} />
                    <p className="text-gray-400 text-sm">No issues detected! Great job.</p>
                  </div>
                ) : (
                  result.issues.map((issue, idx) => (
                    <div key={idx} className="bg-[#161b22] rounded-lg border border-gray-800 overflow-hidden group hover:border-gray-700 transition-all">
                      <div className={`h-1 w-full ${
                        issue.severity === 'critical' ? 'bg-red-500' : 
                        issue.severity === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                      }`} />
                      <div className="p-3">
                        <div className="flex items-start justify-between mb-1">
                           <div className="flex items-center gap-2">
                             <span className="text-xs font-mono text-gray-500">Ln {issue.line}</span>
                             <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                               issue.severity === 'critical' ? 'bg-red-500/10 text-red-400' : 
                               issue.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-blue-500/10 text-blue-400'
                             }`}>
                               {issue.severity}
                             </span>
                           </div>
                        </div>
                        <p className="text-sm text-gray-300 mb-2">{issue.message}</p>
                        {issue.suggestion && (
                          <div className="bg-[#0d1117] p-2 rounded text-xs text-gray-400 border border-gray-800/50 mt-2">
                            <span className="text-blue-400 font-semibold mr-1">Fix:</span>
                            {issue.suggestion}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            {/* Best Practices Section */}
            {result.bestPractices && result.bestPractices.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Best Practices</h3>
                <ul className="space-y-2">
                  {result.bestPractices.map((practice, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-400">
                      <Icons.Info size={14} className="mt-0.5 text-blue-500 shrink-0" />
                      <span>{practice}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
};

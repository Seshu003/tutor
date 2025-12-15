import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { CodeEditor } from './components/CodeEditor';
import { AnalysisPanel } from './components/AnalysisPanel';
import { File, EditorState, AnalysisResult } from './types';
import { analyzeCode } from './services/geminiService';
import { Icons } from './components/Icon';

const INITIAL_FILES: File[] = [
  {
    id: '1',
    name: 'fibonacci.ts',
    language: 'typescript',
    content: `function fibonacci(n: number) {
  if (n <= 1) {
    return n
  }
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate the 10th fibonacci number
const result = fibonacci(10);
console.log("Result:", result);`
  },
  {
    id: '2',
    name: 'user_auth.js',
    language: 'javascript',
    content: `const users = [];

function register(username, password) {
  if(!username || !password) return false;
  
  // Security flaw: storing password in plain text
  users.push({ username, password });
  return true;
}

function login(username, password) {
  const user = users.find(u => u.username == username);
  if(user && user.password == password) {
    return "token_123";
  }
  return null;
}`
  },
  {
    id: '3',
    name: 'styles.css',
    language: 'css',
    content: `.container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  hieght: 100vh; /* Typo here */
  background-color: #f0f0f0;
}

.button {
  color: white;
  background: blue;
}`
  }
];

const detectLanguage = (fileName: string): File['language'] => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch(ext) {
    case 'js': case 'jsx': return 'javascript';
    case 'ts': case 'tsx': return 'typescript';
    case 'py': return 'python';
    case 'html': return 'html';
    case 'css': return 'css';
    case 'json': return 'json';
    default: return 'javascript';
  }
};

export default function App() {
  const [state, setState] = useState<EditorState>({
    activeFileId: '1',
    files: INITIAL_FILES,
    isAnalyzing: false,
    analysis: {}
  });

  const [viewState, setViewState] = useState({
    showSidebar: true,
    showAnalysis: true,
    isSearchVisible: false,
    searchQuery: '',
    fontSize: 14,
    showSettings: false,
    showViewMenu: false
  });

  const activeFile = state.files.find(f => f.id === state.activeFileId) || state.files[0];
  const activeAnalysis = state.analysis[state.activeFileId] || null;

  const handleFileSelect = (id: string) => {
    setState(prev => ({ ...prev, activeFileId: id }));
  };

  const handleCodeChange = (newContent: string) => {
    setState(prev => ({
      ...prev,
      files: prev.files.map(f => f.id === prev.activeFileId ? { ...f, content: newContent } : f),
    }));
  };

  const handleNewFile = (name: string) => {
    const newFile: File = {
      id: crypto.randomUUID(),
      name: name,
      language: detectLanguage(name),
      content: '// Start coding here...'
    };
    setState(prev => ({
      ...prev,
      files: [...prev.files, newFile],
      activeFileId: newFile.id
    }));
  };

  const handleUploadFile = (file: globalThis.File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const newFile: File = {
        id: crypto.randomUUID(),
        name: file.name,
        language: detectLanguage(file.name),
        content
      };
      setState(prev => ({
        ...prev,
        files: [...prev.files, newFile],
        activeFileId: newFile.id
      }));
    };
    reader.readAsText(file);
  };

  const handleDeleteFile = (id: string) => {
    if (state.files.length <= 1) {
      alert("Cannot delete the last file.");
      return;
    }
    if (!confirm("Are you sure you want to delete this file?")) return;

    setState(prev => {
      const remainingFiles = prev.files.filter(f => f.id !== id);
      const newActiveId = id === prev.activeFileId ? remainingFiles[0].id : prev.activeFileId;
      return {
        ...prev,
        files: remainingFiles,
        activeFileId: newActiveId
      };
    });
  };

  const handleAnalyze = async () => {
    if (state.isAnalyzing) return;
    setState(prev => ({ ...prev, isAnalyzing: true }));
    try {
      const result = await analyzeCode(activeFile.content, activeFile.language);
      setState(prev => ({
        ...prev,
        isAnalyzing: false,
        analysis: { ...prev.analysis, [prev.activeFileId]: result }
      }));
    } catch (error) {
      console.error(error);
      setState(prev => ({ ...prev, isAnalyzing: false }));
      alert("Analysis failed. Please check your API key.");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0d1117] text-white font-sans overflow-hidden">
      
      {/* Settings Modal */}
      {viewState.showSettings && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center" onClick={() => setViewState(p => ({...p, showSettings: false}))}>
          <div className="bg-[#161b22] border border-gray-700 rounded-lg p-6 w-96 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2"><Icons.Settings size={18} /> Editor Settings</h2>
              <button onClick={() => setViewState(p => ({...p, showSettings: false}))} className="text-gray-400 hover:text-white">
                <Icons.Close size={18} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Font Size ({viewState.fontSize}px)</label>
                <input 
                  type="range" 
                  min="10" 
                  max="24" 
                  value={viewState.fontSize} 
                  onChange={(e) => setViewState(p => ({...p, fontSize: parseInt(e.target.value)}))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setViewState(p => ({...p, showSettings: false}))}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded text-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="h-12 border-b border-gray-800 flex items-center justify-between px-4 bg-[#161b22] select-none z-10 relative">
        <div className="flex items-center gap-2">
           <div className="bg-blue-600 p-1.5 rounded-lg">
             <Icons.FileCode size={18} className="text-white" />
           </div>
           <span className="font-bold tracking-tight text-gray-200">Zenith<span className="text-blue-500">AI</span></span>
        </div>
        
        <div className="flex items-center bg-[#0d1117] border border-gray-800 rounded-md px-1 py-1 gap-1 text-sm text-gray-400 relative">
           <button 
             onClick={() => setViewState(p => ({...p, isSearchVisible: !p.isSearchVisible, showSidebar: true }))}
             className={`flex items-center gap-1.5 px-3 py-1 rounded hover:text-white transition-colors ${viewState.isSearchVisible ? 'text-blue-400 bg-gray-800' : ''}`}
           >
             <Icons.Search size={14}/> Search
           </button>
           
           <div className="relative">
             <button 
               onClick={() => setViewState(p => ({...p, showViewMenu: !p.showViewMenu}))}
               className={`flex items-center gap-1.5 px-3 py-1 rounded hover:text-white transition-colors ${viewState.showViewMenu ? 'text-blue-400 bg-gray-800' : ''}`}
             >
               <Icons.Layout size={14}/> View
             </button>
             {viewState.showViewMenu && (
               <div className="absolute top-full mt-2 left-0 w-40 bg-[#161b22] border border-gray-700 rounded shadow-xl py-1 z-50 text-xs">
                 <button 
                   onClick={() => setViewState(p => ({...p, showSidebar: !p.showSidebar, showViewMenu: false}))}
                   className="w-full text-left px-3 py-2 hover:bg-blue-600 hover:text-white flex items-center justify-between"
                 >
                   <span>Sidebar</span>
                   {viewState.showSidebar ? <Icons.Eye size={12}/> : <Icons.EyeOff size={12}/>}
                 </button>
                 <button 
                   onClick={() => setViewState(p => ({...p, showAnalysis: !p.showAnalysis, showViewMenu: false}))}
                   className="w-full text-left px-3 py-2 hover:bg-blue-600 hover:text-white flex items-center justify-between"
                 >
                   <span>Analysis Panel</span>
                   {viewState.showAnalysis ? <Icons.Eye size={12}/> : <Icons.EyeOff size={12}/>}
                 </button>
               </div>
             )}
           </div>

           <button 
             onClick={() => setViewState(p => ({...p, showSettings: true}))}
             className="flex items-center gap-1.5 px-3 py-1 rounded hover:text-white transition-colors"
           >
             <Icons.Settings size={14}/> Settings
           </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold border border-white/10">
            JS
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {viewState.showSidebar && (
          <Sidebar 
            files={state.files} 
            activeFileId={state.activeFileId} 
            onSelectFile={handleFileSelect} 
            onNewFile={handleNewFile}
            onUploadFile={handleUploadFile}
            onDeleteFile={handleDeleteFile}
            isSearchVisible={viewState.isSearchVisible}
            searchQuery={viewState.searchQuery}
            setSearchQuery={(q) => setViewState(p => ({...p, searchQuery: q}))}
          />
        )}

        {/* Editor Area */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0d1117]">
          {/* Editor Tabs */}
          <div className="flex items-center bg-[#0d1117] border-b border-gray-800 overflow-x-auto no-scrollbar">
             {state.files.map(file => (
               <div 
                 key={file.id}
                 onClick={() => handleFileSelect(file.id)}
                 className={`
                   px-4 py-2 text-sm border-r border-gray-800 cursor-pointer flex items-center gap-2 min-w-fit select-none
                   ${file.id === state.activeFileId ? 'bg-[#1e1e1e] text-blue-400 border-t-2 border-t-blue-500' : 'text-gray-500 hover:bg-[#161b22] hover:text-gray-300 border-t-2 border-t-transparent'}
                 `}
               >
                 <Icons.FileCode size={14} className={file.id === state.activeFileId ? 'text-blue-400' : 'text-gray-600'} />
                 {file.name}
                 <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteFile(file.id); }}
                    className="ml-1 opacity-0 hover:opacity-100 group-hover:opacity-100 text-gray-500 hover:text-red-400"
                 >
                    <Icons.Close size={12} />
                 </button>
               </div>
             ))}
          </div>
          
          {/* Actual Editor */}
          <div className="flex-1 relative">
            {state.files.length > 0 ? (
              <CodeEditor 
                code={activeFile.content} 
                language={activeFile.language} 
                onChange={handleCodeChange}
                issues={activeAnalysis?.issues}
                fontSize={viewState.fontSize}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-600">
                <p>No files open</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - AI Analysis */}
        {viewState.showAnalysis && (
          <AnalysisPanel 
            result={activeAnalysis} 
            isLoading={state.isAnalyzing}
            onAnalyze={handleAnalyze}
          />
        )}
      </div>
      
      {/* Status Bar */}
      <div className="h-6 bg-blue-600 text-white text-[10px] px-3 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><Icons.Code size={10} /> master*</span>
          <span className="opacity-70">
            {activeAnalysis?.issues.length || 0} issues found
          </span>
        </div>
        <div className="flex items-center gap-3">
          {activeFile && (
            <>
              <span>Ln {activeFile.content.split('\n').length}, Col 1</span>
              <span>UTF-8</span>
              <span>{activeFile.language.toUpperCase()}</span>
            </>
          )}
          <span className="flex items-center gap-1"><Icons.Check size={10}/> AI Ready</span>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useRef } from 'react';
import { File } from '../types';
import { Icons } from './Icon';

interface SidebarProps {
  files: File[];
  activeFileId: string;
  onSelectFile: (id: string) => void;
  onNewFile: (name: string) => void;
  onUploadFile: (file: globalThis.File) => void;
  onDeleteFile: (id: string) => void;
  isSearchVisible: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  files, 
  activeFileId, 
  onSelectFile,
  onNewFile,
  onUploadFile,
  onDeleteFile,
  isSearchVisible,
  searchQuery,
  setSearchQuery
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFileName.trim()) {
      onNewFile(newFileName.trim());
      setNewFileName('');
      setIsCreating(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadFile(e.target.files[0]);
    }
    // Reset input so same file can be uploaded again if deleted
    if (e.target.value) e.target.value = '';
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-64 bg-[#0d1117] border-r border-gray-800 flex flex-col h-full text-gray-300 select-none">
      <div className="p-4 border-b border-gray-800 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-semibold tracking-wider text-sm text-gray-400">EXPLORER</span>
          <div className="flex items-center gap-2">
             <button onClick={() => setIsCreating(true)} className="hover:text-white" title="New File">
               <Icons.Plus size={16} />
             </button>
             <button onClick={handleUploadClick} className="hover:text-white" title="Upload File">
               <Icons.Upload size={16} />
             </button>
          </div>
        </div>
        
        {isSearchVisible && (
          <div className="relative">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              className="w-full bg-[#161b22] border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-blue-500"
              autoFocus
            />
          </div>
        )}
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />
      
      <div className="flex-1 overflow-y-auto py-2">
        <div className="px-2">
          <div className="flex items-center space-x-1 py-1 px-2 text-blue-400 hover:bg-[#1f2937] rounded cursor-pointer">
            <Icons.ChevronDown size={14} />
            <Icons.Folder size={14} className="fill-blue-500/20" />
            <span className="text-sm font-bold">PROJECT-ROOT</span>
          </div>
          
          <div className="mt-1 ml-2 pl-2 border-l border-gray-800">
            {isCreating && (
               <form onSubmit={handleCreateSubmit} className="flex items-center space-x-2 py-1.5 px-2 mb-0.5">
                 <Icons.FileCode size={14} className="text-gray-500" />
                 <input 
                    type="text" 
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    className="bg-[#161b22] border border-blue-500 rounded px-1 py-0.5 text-sm text-white w-full focus:outline-none"
                    placeholder="filename.js"
                    autoFocus
                    onBlur={() => { if(!newFileName) setIsCreating(false); }}
                 />
               </form>
            )}

            {filteredFiles.map((file) => (
              <div
                key={file.id}
                onClick={() => onSelectFile(file.id)}
                className={`group flex items-center justify-between py-1.5 px-2 rounded cursor-pointer text-sm mb-0.5 transition-colors ${
                  activeFileId === file.id
                    ? 'bg-[#21262d] text-white border-l-2 border-blue-500'
                    : 'hover:bg-[#161b22] text-gray-400'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <Icons.FileCode size={14} className={activeFileId === file.id ? 'text-blue-400' : 'text-gray-500'} />
                  <span className="truncate">{file.name}</span>
                </div>
                
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeleteFile(file.id); }}
                  className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
                  title="Delete"
                >
                  <Icons.Trash size={12} />
                </button>
              </div>
            ))}
            
            {filteredFiles.length === 0 && searchQuery && (
              <div className="text-xs text-gray-600 px-2 py-2 italic">No files found</div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-800 text-xs text-gray-600 flex justify-center">
         Zenith AI v1.2.0
      </div>
    </div>
  );
};

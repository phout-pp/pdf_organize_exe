import React, { useRef } from 'react';

const Dropzone = ({ onFilesSelected }) => {
  const fileInputRef = useRef(null);

  const handleFiles = (files) => {
    const pdfFiles = Array.from(files).filter(file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'));
    if (pdfFiles.length > 0) {
      onFilesSelected(pdfFiles);
    }
  };

  const handleClick = async () => {
    if (window.ipcRenderer && window.ipcRenderer.openPdf) {
      const files = await window.ipcRenderer.openPdf();
      if (files && files.length > 0) {
        onFilesSelected(files);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e) => {
    handleFiles(e.target.files);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 bg-white dark:bg-zinc-950 transition-colors duration-300 min-h-[400px]">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept="application/pdf"
        className="hidden"
      />
      <div className="w-full max-w-2xl flex flex-col items-center">
        <div 
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="group relative w-full aspect-video md:aspect-[2/1] rounded-[32px] border-2 border-dashed border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/10 hover:border-primary/50 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-all duration-500 flex flex-col items-center justify-center p-6 cursor-pointer overflow-hidden shadow-sm"
        >
          <div className="absolute inset-0 bg-primary/5 dark:bg-primary/10 opacity-0 group-hover:opacity-100 blur-[80px] transition-opacity duration-700 pointer-events-none" />
          
          <div className="relative flex flex-col items-center gap-4 text-center z-10">
            <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl flex items-center justify-center shadow-xl shadow-zinc-200/50 dark:shadow-none group-hover:shadow-primary/20 transition-all duration-500 group-hover:scale-110">
              <svg 
                width="32" 
                height="32" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="1.5" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="text-primary"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            
            <div className="space-y-1">
              <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight font-outfit uppercase">
                Tap to select PDF files
              </p>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium uppercase tracking-wide">
                or drag and drop them here
              </p>
            </div>
          </div>
          
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-3.5 py-1.5 bg-zinc-50 dark:bg-zinc-900 rounded-full border border-zinc-100 dark:border-zinc-800 z-10">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 tracking-wider uppercase">Local Processing Only</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dropzone;

import React, { useState, useRef, useEffect } from 'react';
import { mergePDFs, splitPDF, unlockPDF, removePagesFromPDF, downloadBlob, getPageCount, renderPageThumbnail } from '../utils/pdf';
import OrganizeTool from './OrganizeTool';

const Workspace = ({ files, activeTool, removeFile, clearFiles, onAddFiles }) => {
  const [processing, setProcessing] = useState(false);
  const [loadingPages, setLoadingPages] = useState(false);
  const [pageInfo, setPageInfo] = useState({});
  const [selectedPages, setSelectedPages] = useState({});
  const [thumbnails, setThumbnails] = useState({});
  const fileInputRef = useRef(null);

  const getFileId = (file) => `${file.name}-${file.size}`;

  useEffect(() => {
    const loadPageData = async () => {
      setLoadingPages(true);
      const newCounts = { ...pageInfo };
      const newSelections = { ...selectedPages };
      let changed = false;

      for (const file of files) {
        const id = getFileId(file);
        if (newCounts[id] === undefined) {
          try {
            const count = await getPageCount(file);
            newCounts[id] = count;
            newSelections[id] = Array.from({ length: count }, (_, i) => i);
            changed = true;
            
            // Load thumbnails sequentially for this file
            for (let i = 0; i < count; i++) {
              const thumb = await renderPageThumbnail(file, i + 1);
              setThumbnails(prev => ({
                ...prev,
                [`${id}-${i}`]: thumb
              }));
            }
          } catch (e) {
            console.error('Failed to load data for', file.name, e);
            newCounts[id] = 0;
          }
        }
      }

      if (changed) {
        setPageInfo(newCounts);
        setSelectedPages(newSelections);
      }
      setLoadingPages(false);
    };

    if (activeTool === 'split') {
      loadPageData();
    }
  }, [files, activeTool]);

  const togglePageSelection = (file, index) => {
    const id = getFileId(file);
    setSelectedPages(prev => {
      const current = prev[id] || [];
      const updated = current.includes(index)
        ? current.filter(i => i !== index)
        : [...current, index].sort((a, b) => a - b);
      return { ...prev, [id]: updated };
    });
  };

  const selectAllPages = (file) => {
    const id = getFileId(file);
    const count = pageInfo[id] || 0;
    setSelectedPages(prev => ({ ...prev, [id]: Array.from({ length: count }, (_, i) => i) }));
  };

  const deselectAllPages = (file) => {
    const id = getFileId(file);
    setSelectedPages(prev => ({ ...prev, [id]: [] }));
  };

  const handleAction = async () => {
    if (processing || files.length === 0) return;
    
    try {
      if (activeTool === 'merge') {
        if (files.length < 2) {
          alert('Select at least 2 files to merge.');
          return;
        }
        setProcessing(true);
        const mergedData = await mergePDFs(files);
        
        // Name after the first file
        const baseName = files[0].name.replace('.pdf', '');
        downloadBlob(mergedData, `${baseName}_merged.pdf`);
      } else if (activeTool === 'split') {
        setProcessing(true);
        // Process all files that have page selections
        for (const file of files) {
          const id = getFileId(file);
          const indices = selectedPages[id] || [];
          if (indices.length > 0) {
            const splitFilesData = await splitPDF(file, indices);
            for (const item of splitFilesData) {
              downloadBlob(item.data, `${file.name.replace('.pdf', '')}_page_${item.pageNumber}.pdf`);
            }
          }
        }
      } else if (activeTool === 'unlock') {
        const password = prompt('Enter PDF password:');
        setProcessing(true);
        // Unlock all selected files
        for (const file of files) {
          const unlockedData = await unlockPDF(file, password || undefined);
          downloadBlob(unlockedData, `${file.name.replace('.pdf', '')}_unlocked.pdf`);
        }
      }
    } catch (error) {
      console.error('PDF Operation Failed:', error);
      alert('Operation Failed: ' + (error.message || 'Error processing files.'));
    } finally {
      setProcessing(false);
    }
  };

  const handleAddFiles = async () => {
    if (window.ipcRenderer && window.ipcRenderer.openPdf) {
      const newFiles = await window.ipcRenderer.openPdf();
      if (newFiles && newFiles.length > 0) {
        onAddFiles(newFiles);
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(file => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'));
    if (selectedFiles.length > 0) {
      onAddFiles(selectedFiles);
    }
  };

  if (activeTool === 'organize') {
    return <OrganizeTool files={files} onAddFiles={onAddFiles} />;
  }

  return (
    <div className="flex-1 flex flex-col items-center p-4 md:p-12 bg-white dark:bg-zinc-950 min-h-full pb-32 transition-colors duration-300 overflow-y-auto">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept="application/pdf" className="hidden" />
      
      <div className="w-full max-w-4xl flex flex-col h-full">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 px-2">
          <h2 className="text-xl md:text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-outfit uppercase tracking-tight">
            Selected Files ({files.length})
          </h2>
          <div className="flex gap-2">
            <button onClick={handleAddFiles} className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 font-bold text-[10px] md:text-xs rounded-full border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all uppercase tracking-wider">
              Add Files
            </button>
            <button onClick={clearFiles} className="px-4 py-2 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 font-bold text-[10px] md:text-xs rounded-full border border-red-100 dark:border-red-900/20 hover:bg-red-100 transition-all uppercase tracking-wider">
              Clear All
            </button>
          </div>
        </div>

        {/* File List */}
        <div className="space-y-6 mb-12">
          {files.map((file, fileIndex) => {
            const id = getFileId(file);
            const count = pageInfo[id];
            const isSplit = activeTool === 'split';

            return (
              <div key={id} className="p-5 md:p-8 bg-zinc-50 dark:bg-zinc-900/30 rounded-[32px] border border-zinc-100 dark:border-zinc-800 transition-all shadow-sm">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 md:w-14 md:h-14 bg-primary rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-primary/20">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm md:text-lg font-bold text-zinc-900 dark:text-zinc-100 truncate">{file.name}</p>
                    <p className="text-[10px] md:text-xs text-zinc-500 font-bold uppercase tracking-[0.1em]">
                      {(file.size / 1024 / 1024).toFixed(2)} MB {count !== undefined ? `• ${count} Pages` : ''}
                    </p>
                  </div>
                  <button onClick={() => removeFile(fileIndex)} className="p-2 text-zinc-300 hover:text-red-500 transition-colors">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>

                {/* Page Selection UI for Split */}
                {isSplit && (
                  <div className="mt-4 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                    {loadingPages && !count ? (
                      <div className="flex items-center gap-3 text-zinc-400 font-bold text-[10px] uppercase tracking-widest animate-pulse">
                        <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        Analyzing PDF structure...
                      </div>
                    ) : count > 0 ? (
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <p className="text-[10px] md:text-xs font-bold text-zinc-400 uppercase tracking-[0.15em]">
                            Pages to Extract ({selectedPages[id]?.length || 0})
                          </p>
                          <div className="flex gap-4">
                            <button onClick={() => selectAllPages(file)} className="text-[10px] font-bold text-primary uppercase hover:underline">Select All</button>
                            <button onClick={() => deselectAllPages(file)} className="text-[10px] font-bold text-zinc-400 uppercase hover:underline">Clear</button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                          {Array.from({ length: count }, (_, i) => {
                            const isSelected = selectedPages[id]?.includes(i);
                            const thumb = thumbnails[`${id}-${i}`];
                            return (
                              <div key={i} className="relative group">
                                <button
                                  onClick={() => togglePageSelection(file, i)}
                                  className={`relative w-full aspect-[1/1.4] rounded-xl overflow-hidden transition-all border-2 ${
                                    isSelected
                                    ? 'border-primary shadow-lg shadow-primary/20 scale-[0.98]'
                                    : 'border-zinc-100 dark:border-zinc-800 hover:border-primary/30'
                                  }`}
                                >
                                  {thumb ? (
                                    <img 
                                      src={thumb} 
                                      alt={`Page ${i + 1}`} 
                                      className={`w-full h-full object-contain pointer-events-none select-none ${isSelected ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`} 
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-zinc-100 dark:bg-zinc-800 animate-pulse flex items-center justify-center">
                                      <span className="text-[10px] font-bold text-zinc-400">{i + 1}</span>
                                    </div>
                                  )}
                                  
                                  {/* Selection Overlay */}
                                  <div className={`absolute inset-0 transition-colors ${isSelected ? 'bg-primary/5' : 'bg-transparent group-hover:bg-black/5'}`} />
                                  
                                  {/* Checkmark Circle */}
                                  <div className={`absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                                    isSelected ? 'bg-primary text-white scale-100' : 'bg-white/90 dark:bg-zinc-800/90 text-zinc-300 scale-0 group-hover:scale-75'
                                  }`}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                  </div>

                                  {/* Page Number Label */}
                                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                                    <p className="text-[10px] font-bold text-white text-center uppercase tracking-widest">Page {i + 1}</p>
                                  </div>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Unable to load pages. The PDF might be protected.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Main Action Button */}
        <div className="mt-auto flex flex-col items-center px-4">
          <button
            onClick={handleAction}
            disabled={processing || !activeTool || files.length === 0}
            className={`w-full max-w-md py-5 md:py-6 rounded-[32px] font-bold text-sm md:text-lg shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-4 uppercase tracking-[0.2em] ${
              processing || !activeTool || files.length === 0
              ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-300 dark:text-zinc-700 cursor-not-allowed shadow-none border border-zinc-200 dark:border-zinc-800'
              : 'bg-primary text-white shadow-primary/40 hover:bg-primary-dark hover:-translate-y-1'
            }`}
          >
            {processing && (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {activeTool ? `${activeTool.replace('_', ' ')} Now` : 'Select a tool'}
          </button>
          {!activeTool && (
            <p className="mt-6 text-[10px] md:text-xs text-zinc-400 font-bold uppercase tracking-[0.2em] animate-pulse">
              Select a tool from the menu to continue
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Workspace;

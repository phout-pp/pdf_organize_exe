import React, { useState, useEffect, useRef } from 'react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { renderPageThumbnail, createCustomPDF, downloadBlob, getPageCount } from '../utils/pdf';

const PagePreview = ({ page, id, isDragging, style, attributes, listeners, onZoom, onDelete, onDuplicate, onRotate, index }) => {
  return (
    <div 
      style={style} 
      className={`relative flex flex-col items-center group p-2 transition-opacity ${isDragging ? 'opacity-30' : 'opacity-100'}`}
    >
      {/* Thumbnail Container */}
      <div className="relative w-full aspect-[1/1.4] bg-white border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden shadow-sm group-hover:shadow-md dark:group-hover:shadow-primary/10 group-hover:border-primary/50 transition-all flex items-center justify-center">
        
        {/* Drag handle (Page Preview) */}
        <div 
          {...attributes} 
          {...listeners}
          className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing flex items-center justify-center"
        >
          {page.thumbnail ? (
            <img 
              src={page.thumbnail} 
              alt={`Page ${page.originalIndex + 1}`} 
              style={{ transform: `rotate(${page.rotation || 0}deg)` }}
              className="w-full h-full object-contain transition-transform duration-300 pointer-events-none select-none" 
            />
          ) : (
            <div className="animate-pulse w-full h-full bg-zinc-100 dark:bg-zinc-900" />
          )}
        </div>

        {/* Action Menu (HIGHER Z-INDEX) */}
        {!isDragging && (
          <div className="absolute top-1.5 right-1.5 flex bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm rounded-lg shadow-2xl border border-zinc-200 dark:border-zinc-700 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 z-30 flex-nowrap shrink-0 overflow-hidden">
            <button 
              onMouseDown={(e) => e.stopPropagation()} 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onZoom(page); }}
              className="p-2 md:p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700 shrink-0 transition-colors pointer-events-auto"
              title="Zoom In"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="md:w-[14px] md:h-[14px]"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
            </button>
            <button 
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRotate(id); }}
              className="p-2 md:p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700 shrink-0 transition-colors pointer-events-auto"
              title="Rotate"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="md:w-[14px] md:h-[14px]"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            </button>
            <button 
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDuplicate(id); }}
              className="p-2 md:p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-r border-zinc-200 dark:border-zinc-700 shrink-0 transition-colors pointer-events-auto"
              title="Duplicate"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="md:w-[14px] md:h-[14px]"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            </button>
            <button 
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDelete(id); }}
              className="p-2 md:p-1.5 hover:bg-red-500 hover:text-white text-red-500 shrink-0 transition-all pointer-events-auto"
              title="Delete"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="md:w-[14px] md:h-[14px]"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            </button>
          </div>
        )}
      </div>

      {/* Label Area */}
      <div className="mt-2 flex flex-col items-center w-full">
        <div className="bg-pink-100 dark:bg-pink-900/30 px-3 py-1 rounded-full w-full max-w-[140px]">
          <p className="text-[10px] font-bold text-pink-700 dark:text-pink-300 uppercase tracking-tighter truncate text-center">
            {page.fileName}
          </p>
        </div>
        <div className="text-[11px] font-black text-zinc-500 dark:text-zinc-400 mt-1">
          {index + 1}
        </div>
      </div>
    </div>
  );
};

const SortablePage = ({ id, page, onZoom, onDelete, onDuplicate, onRotate, index }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <PagePreview 
        id={id}
        page={page}
        isDragging={isDragging}
        attributes={attributes}
        listeners={listeners}
        onZoom={onZoom}
        onDelete={onDelete}
        onDuplicate={onDuplicate}
        onRotate={onRotate}
        index={index}
      />
    </div>
  );
};

const OrganizeTool = ({ files, onAddFiles }) => {
  const [pages, setPages] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [zoomPage, setZoomPage] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const fileInputRef = useRef(null);
  const processedFilesRef = useRef(new Set());
  const processingFilesRef = useRef(new Set()); 
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const loadNewPages = async () => {
      const filesToProcess = files.filter(file => {
        const fileId = `${file.name}-${file.size}`;
        return !processedFilesRef.current.has(fileId) && !processingFilesRef.current.has(fileId);
      });

      if (filesToProcess.length === 0) return;

      filesToProcess.forEach(file => {
        const fileId = `${file.name}-${file.size}`;
        processingFilesRef.current.add(fileId);
      });

      let newPages = [];
      for (const file of filesToProcess) {
        const fileId = `${file.name}-${file.size}`;
        try {
          const count = await getPageCount(file);
          for (let i = 0; i < count; i++) {
            const thumbnail = await renderPageThumbnail(file, i + 1);
            newPages.push({
              id: `${file.name}-${file.size}-${i}-${Math.random()}`,
              file: file,
              fileName: file.name,
              originalIndex: i,
              thumbnail: thumbnail,
              rotation: 0
            });
          }
          processedFilesRef.current.add(fileId);
        } catch (e) {
          console.error('Error loading pages for', file.name, e);
        } finally {
          processingFilesRef.current.delete(fileId);
        }
      }

      if (newPages.length > 0) {
        setPages(prev => [...prev, ...newPages]);
      }
    };
    loadNewPages();
  }, [files]);

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setPages((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
    setActiveId(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const deletePage = (id) => {
    setPages(prev => prev.filter(p => p.id !== id));
    if (zoomPage && zoomPage.id === id) setZoomPage(null);
  };

  const duplicatePage = (id) => {
    setPages(prev => {
      const index = prev.findIndex(p => p.id === id);
      const newPage = { ...prev[index], id: `${prev[index].id}-dup-${Math.random()}` };
      const updated = [...prev];
      updated.splice(index + 1, 0, newPage);
      return updated;
    });
  };

  const rotatePage = (id, degrees = 90) => {
    setPages(prev => prev.map(p => 
      p.id === id ? { ...p, rotation: (p.rotation + degrees + 360) % 360 } : p
    ));
    if (zoomPage && zoomPage.id === id) {
      setZoomPage(prev => ({ ...prev, rotation: (prev.rotation + degrees + 360) % 360 }));
    }
  };

  const handleMerge = async () => {
    if (processing || pages.length === 0) return;
    setProcessing(true);
    try {
      const pageConfigs = pages.map(p => ({
        file: p.file,
        pageIndex: p.originalIndex,
        rotation: p.rotation
      }));
      const organizedData = await createCustomPDF(pageConfigs);
      
      // Name after the first original file
      const baseName = pages[0].fileName.replace('.pdf', '');
      downloadBlob(organizedData, `${baseName}_organized.pdf`);
    } catch (error) {
      console.error('Failed to merge PDF:', error);
      alert('Merge failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleSplitAll = async () => {
    if (processing || pages.length === 0) return;
    setProcessing(true);
    try {
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i];
        const pageConfigs = [{
          file: p.file,
          pageIndex: p.originalIndex,
          rotation: p.rotation
        }];
        const pdfData = await createCustomPDF(pageConfigs);
        const fileName = `${p.fileName.replace('.pdf', '')}_page_${i + 1}.pdf`;
        downloadBlob(pdfData, fileName);
      }
    } catch (error) {
      console.error('Failed to split PDF:', error);
      alert('Split failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleAddMore = async () => {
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

  const navigateZoom = (dir) => {
    const currentIndex = pages.findIndex(p => p.id === zoomPage.id);
    const nextIndex = currentIndex + dir;
    if (nextIndex >= 0 && nextIndex < pages.length) {
      setZoomPage(pages[nextIndex]);
    }
  };

  const activePage = activeId ? pages.find(p => p.id === activeId) : null;

  return (
    <div className="w-full flex flex-col h-full bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple accept="application/pdf" className="hidden" />
      
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 md:p-5 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-40 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          <h2 className="text-sm font-black text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em] font-outfit">Organize Pages</h2>
          <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded uppercase">{pages.length} Pages</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
          <button 
            onClick={handleSplitAll}
            disabled={processing || pages.length === 0}
            className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-bold text-[10px] sm:text-xs rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all flex items-center justify-center gap-2 uppercase tracking-widest active:scale-95 disabled:opacity-50 border border-zinc-200 dark:border-zinc-700"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
            <span className="hidden xs:inline">Split All</span>
            <span className="xs:hidden">Split</span>
          </button>
          <button 
            onClick={handleMerge}
            disabled={processing || pages.length === 0}
            className="flex-1 sm:flex-none px-6 sm:px-8 py-3 bg-primary text-white font-bold text-[10px] sm:text-xs rounded-full hover:bg-primary-dark transition-all shadow-xl shadow-primary/25 flex items-center justify-center gap-2 uppercase tracking-widest active:scale-95 disabled:opacity-50"
          >
            {processing ? (
              <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21v-4m0-4V7m0-4v4m0 0H8m4 0h4m-4 14h-4m4 0h4"/></svg>
            )}
            <span className="hidden xs:inline">Merge All</span>
            <span className="xs:hidden">Merge</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-8 overflow-y-auto pb-32 md:pb-8">
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext 
            items={pages.map(p => p.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10 max-w-[1600px] mx-auto">
              {pages.map((page, index) => (
                <SortablePage 
                  key={page.id} 
                  id={page.id} 
                  page={page}
                  index={index}
                  onDelete={deletePage}
                  onDuplicate={duplicatePage}
                  onRotate={rotatePage}
                  onZoom={(p) => setZoomPage(p)}
                />
              ))}
              
              <div 
                onClick={handleAddMore}
                className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[20px] sm:rounded-[24px] aspect-[1/1.4] flex flex-col items-center justify-center p-4 sm:p-6 text-center group cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-900/50 transition-all hover:border-primary/50"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="sm:w-6 sm:h-6"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </div>
                <p className="text-[9px] sm:text-[10px] font-black text-primary uppercase leading-tight tracking-[0.1em]">Add More</p>
              </div>
            </div>
          </SortableContext>

          <DragOverlay adjustScale={true}>
            {activeId && activePage ? (
              <div className="w-32 md:w-40 opacity-90 shadow-2xl">
                <PagePreview 
                  id={activeId}
                  page={activePage}
                  isDragging={false}
                  index={pages.findIndex(p => p.id === activeId)}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Zoom Modal */}
      {zoomPage && (
        <div 
          className="fixed inset-0 z-[100] bg-zinc-950/80 flex flex-col items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-300"
          onClick={() => setZoomPage(null)}
        >
          <button className="absolute top-6 right-6 text-white/50 p-2 hover:text-white hover:bg-white/10 rounded-full transition-all">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>

          <div 
            className="relative max-w-full max-h-[80vh] flex flex-col items-center overflow-hidden bg-white shadow-[0_0_100px_rgba(0,0,0,0.5)] rounded-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={zoomPage.thumbnail} 
              alt="Zoomed View" 
              style={{ transform: `rotate(${zoomPage.rotation || 0}deg)` }}
              className="max-w-[90vw] max-h-[75vh] object-contain transition-transform duration-300" 
            />
          </div>

          <div 
            className="mt-8 flex items-center bg-white dark:bg-zinc-900 px-6 py-3 rounded-xl shadow-2xl border border-zinc-100 dark:border-zinc-800 gap-6 z-[110]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigateZoom(-1)}
                disabled={pages.findIndex(p => p.id === zoomPage.id) === 0}
                className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white disabled:opacity-20"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              
              <div className="flex items-center gap-2 font-black text-xs text-zinc-900 dark:text-zinc-100 tracking-widest uppercase">
                <span>{pages.findIndex(p => p.id === zoomPage.id) + 1}</span>
                <span className="text-zinc-300">/</span>
                <span className="text-zinc-400">{pages.length}</span>
              </div>

              <button 
                onClick={() => navigateZoom(1)}
                disabled={pages.findIndex(p => p.id === zoomPage.id) === pages.length - 1}
                className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white disabled:opacity-20"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>

            <div className="w-px h-6 bg-zinc-100 dark:bg-zinc-800" />

            <div className="flex items-center gap-2">
              <button 
                onClick={() => rotatePage(zoomPage.id)}
                className="p-2 text-zinc-400 hover:text-primary transition-colors"
                title="Rotate"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              </button>
              <button 
                onClick={() => rotatePage(zoomPage.id, -90)}
                className="p-2 text-zinc-400 hover:text-primary transition-colors"
                title="Rotate Counter-Clockwise"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="scale-x-[-1]"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              </button>
              <button 
                onClick={() => deletePage(zoomPage.id)}
                className="p-2 text-red-400 hover:text-red-600 transition-colors"
                title="Delete"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizeTool;

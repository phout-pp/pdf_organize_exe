import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dropzone from './components/Dropzone';
import Workspace from './components/Workspace';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [files, setFiles] = useState([]);
  const [activeTool, setActiveTool] = useState(null);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  const handleFilesSelected = (newFiles) => {
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearFiles = () => setFiles([]);

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-zinc-950 font-sans antialiased text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      <Navbar isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />
      <div className="flex flex-1 flex-col md:flex-row relative">
        <Sidebar activeTool={activeTool} setActiveTool={setActiveTool} />
        <main className="flex-1 bg-white dark:bg-zinc-950 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-primary/5 dark:bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-blue-500/5 dark:bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="relative z-10 h-full">
            {files.length === 0 ? (
              <Dropzone onFilesSelected={handleFilesSelected} />
            ) : (
              <Workspace 
                files={files} 
                activeTool={activeTool} 
                removeFile={removeFile} 
                clearFiles={clearFiles}
                onAddFiles={handleFilesSelected}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

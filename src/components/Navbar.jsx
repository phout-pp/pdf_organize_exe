import React from 'react';

const Navbar = ({ isDarkMode, toggleDarkMode }) => {
  return (
    <nav className="h-14 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between px-4 md:px-8 bg-white dark:bg-zinc-950 sticky top-0 z-50 transition-colors duration-300">
      <div 
        onClick={() => window.location.reload()} 
        className="flex items-center gap-2 cursor-pointer group transition-transform active:scale-95"
      >
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">P</div>
        <span className="text-lg md:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight font-outfit uppercase group-hover:text-primary transition-colors">
          PDF<span className="text-primary group-hover:text-primary-dark">ORG</span>
        </span>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <span className="hidden sm:inline-block px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] md:text-[11px] font-bold text-zinc-500 dark:text-zinc-400 rounded-full tracking-wider uppercase">
          100% Local
        </span>
        <button 
          onClick={toggleDarkMode}
          className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors duration-200"
          aria-label="Toggle Dark Mode"
        >
          {isDarkMode ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          )}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

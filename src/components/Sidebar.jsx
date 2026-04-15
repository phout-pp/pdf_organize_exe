import React from 'react';

const actions = [
  { id: 'merge', label: 'Merge', fullLabel: 'Merge PDF', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21v-4m0-4V7m0-4v4m0 0H8m4 0h4m-4 14h-4m4 0h4"/></svg>
  ) },
  { id: 'split', label: 'Split', fullLabel: 'Split PDF', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
  ) },
  { id: 'unlock', label: 'Unlock', fullLabel: 'Unlock PDF', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>
  ) },
  { id: 'organize', label: 'Pages', fullLabel: 'Organize', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
  ) }
];

const Sidebar = ({ activeTool, setActiveTool }) => {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 border-r border-zinc-100 dark:border-zinc-900 bg-white dark:bg-zinc-950 flex-col p-6 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto transition-colors duration-300">
        <div className="text-[10px] font-bold text-zinc-400 tracking-[0.2em] uppercase mb-4">
          Main Tools
        </div>
        <div className="space-y-1">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => setActiveTool(action.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 font-semibold text-sm rounded-xl transition-all duration-200 text-left group ${
                activeTool === action.id 
                ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <span className={`${activeTool === action.id ? 'text-white' : 'text-zinc-400 group-hover:text-primary'} transition-colors`}>
                {action.icon}
              </span>
              {action.fullLabel}
            </button>
          ))}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-100 dark:border-zinc-900 px-4 pt-3 pb-6 flex justify-around items-center z-50 transition-colors duration-300">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => setActiveTool(action.id)}
            className={`flex flex-col items-center gap-1.5 px-3 py-1 transition-all duration-200 ${
              activeTool === action.id ? 'text-primary scale-110' : 'text-zinc-400'
            }`}
          >
            {action.icon}
            <span className="text-[10px] font-bold uppercase tracking-wider">{action.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};

export default Sidebar;

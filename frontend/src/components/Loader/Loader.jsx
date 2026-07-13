import React from 'react';

const Loader = ({ fullPage = false, size = 'md' }) => {
  const sizes = {
    sm: 'h-6 w-6 border-2',
    md: 'h-10 w-10 border-3',
    lg: 'h-16 w-16 border-4'
  };

  const spinner = (
    <div className={`animate-spin rounded-full border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent ${sizes[size]}`} />
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-900/50 backdrop-blur-xs">
        {spinner}
        <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Loading details...</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8">
      {spinner}
    </div>
  );
};

export default Loader;

import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">CampusLoop</span>
            <span>—</span>
            <span>Smart Campus Marketplace and Lost & Found Platform</span>
          </div>
          <div className="text-xs text-slate-400">
            CS1237 Full Stack Project • Phase 1 Foundation Checkpoint
          </div>
        </div>
      </div>
    </footer>
  );
};

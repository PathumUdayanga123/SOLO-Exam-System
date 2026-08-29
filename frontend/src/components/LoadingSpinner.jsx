import React from 'react';

// Spinner indicator
export function Spinner({ className = "h-8 w-8 text-indigo-500" }) {
  return (
    <svg className={`animate-spin ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}

// Card lists placeholder skeletons
export function SkeletonQuestionList({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm animate-pulse space-y-3">
          <div className="flex justify-between items-center">
            <div className="h-4 bg-slate-200 rounded w-1/4"></div>
            <div className="h-6 bg-slate-200 rounded-full w-24"></div>
          </div>
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-3 bg-slate-200 rounded w-1/2"></div>
          <div className="h-10 bg-slate-100 rounded w-full"></div>
        </div>
      ))}
    </div>
  );
}

// Chart loading placeholder
export function SkeletonChart() {
  return (
    <div className="w-full h-64 bg-white rounded-lg border border-slate-200 shadow-sm flex items-center justify-center p-6 animate-pulse">
      <div className="w-full h-full flex flex-col justify-end space-y-4">
        <div className="flex items-end justify-around h-4/5 w-full">
          <div className="bg-slate-200 rounded-t w-10 h-1/4"></div>
          <div className="bg-slate-200 rounded-t w-10 h-2/5"></div>
          <div className="bg-slate-200 rounded-t w-10 h-3/5"></div>
          <div className="bg-slate-200 rounded-t w-10 h-4/5"></div>
          <div className="bg-slate-200 rounded-t w-10 h-1/2"></div>
        </div>
        <div className="h-3 bg-slate-200 rounded w-full"></div>
      </div>
    </div>
  );
}

// Full page loader overlay
export default function LoadingSpinner({ message = "Analyzing paper..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 space-y-4">
      <div className="relative flex items-center justify-center">
        <div className="absolute h-16 w-16 rounded-full border-4 border-indigo-500/20 animate-ping"></div>
        <Spinner className="h-12 w-12 text-indigo-500" />
      </div>
      <p className="text-slate-700 font-display font-medium text-sm animate-pulse tracking-wide">
        {message}
      </p>
    </div>
  );
}

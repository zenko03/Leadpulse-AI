import React from 'react';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ className = '', iconOnly = false, size = 'md' }: LogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`relative flex items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 p-0.5 shadow-md shadow-indigo-500/20 ${iconSizes[size]}`}>
        <img
          src="/logo.png"
          alt="LeadPulse AI Logo"
          className="w-full h-full object-cover rounded-[10px]"
          onError={(e) => {
            // Fallback SVG icon if image fails
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <svg
          className="w-5 h-5 text-white absolute inset-0 m-auto"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2.5"
          style={{ display: 'none' }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>

      {!iconOnly && (
        <span className={`font-display font-bold tracking-tight text-slate-900 ${textSizes[size]}`}>
          Lead<span className="text-indigo-600">Pulse</span>
          <span className="ml-1 px-1.5 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-emerald-100 text-emerald-700 rounded-md">AI</span>
        </span>
      )}
    </div>
  );
}

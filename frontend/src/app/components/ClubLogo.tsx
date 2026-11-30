import React from 'react';
import { Terminal, Shield, Sparkles } from 'lucide-react';

interface ClubLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
}

export function ClubLogo({ className = '', size = 'md', showSubtitle = true }: ClubLogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Insigne stylisé Club Informatique UGB */}
      <div
        className={`${iconSizes[size]} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-neutral-900 text-white font-bold shadow-md shadow-red-950/20 ring-2 ring-red-500/20`}
      >
        <div className="absolute inset-0 bg-red-600/10 rounded-xl blur-sm" />
        <span className="relative flex items-center tracking-tighter">
          <Terminal className={size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'} />
        </span>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span className="font-extrabold text-neutral-900 tracking-tight text-base sm:text-lg">
            CLUB INFO <span className="text-red-600">UGB</span>
          </span>
          <span className="inline-block text-[10px] font-semibold uppercase tracking-wider bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
            2026
          </span>
        </div>
        {showSubtitle && (
          <span className="text-[11px] text-neutral-500 font-medium tracking-normal mt-0.5">
            Université Gaston Berger • Parrainage
          </span>
        )}
      </div>
    </div>
  );
}

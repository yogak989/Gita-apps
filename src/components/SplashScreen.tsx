/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Language } from '../services/gitaApi';

interface SplashScreenProps {
  currentLang: Language;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ currentLang }) => {
  return (
    <div
      role="status"
      aria-label="Memuat Bhagawad Gita..."
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white dark:bg-[#090d16] transition-colors duration-300 px-4"
    >
      <div className="flex flex-col items-center max-w-sm text-center animate-in fade-in zoom-in-95 duration-500">
        {/* Sacred Splash Emblem */}
        <div className="relative mb-6">
          <div className="absolute -inset-3 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 blur-xl animate-pulse" />
          <img
            src="/assets/aistudio/Gemini_Generated_Image_ggxmmeggxmmeggxm_5693b541.jpeg"
            alt="Bhagawad Gita Online — PujaShanti"
            width="160"
            height="160"
            className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-2xl shadow-xl border-2 border-emerald-500/30 object-contain bg-white p-1"
          />
        </div>

        {/* Brand & Spiritual Title */}
        <h1 className="text-xl sm:text-2xl font-display font-extrabold text-[#064e3b] dark:text-emerald-400 tracking-tight">
          {currentLang === 'id' ? 'Bhagawad Gita Online' : 'Bhagavad Gita Online'}
        </h1>
        <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
          PujaShanti Semara Media • 18 Bab Lengkap
        </p>

        {/* Loading Indicator */}
        <div className="mt-8 flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#059669] animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#059669] animate-bounce" />
        </div>

        <span className="sr-only">
          {currentLang === 'id' ? 'Memuat pustaka suci...' : 'Loading scripture...'}
        </span>
      </div>
    </div>
  );
};
